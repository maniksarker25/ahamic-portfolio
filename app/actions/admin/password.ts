'use server';

import { after } from 'next/server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { admins, clientIp, hashPassword, startSession } from '@/lib/server/session';
import { consumeAdminToken, issueAdminToken } from '@/lib/server/admin-tokens';
import { passwordSchema, sendResetEmail } from '@/lib/server/admin-mail';
import { hit } from '@/lib/server/rate-limit';
import { logActivity } from '@/lib/server/activity';

export type PasswordFormState = { ok?: boolean; error?: string; message?: string };

const HOUR = 60 * 60;
/** Same answer whether or not the email belongs to an admin, so the form can't be used to discover accounts. */
const SENT = 'If that email belongs to an active admin, a reset link is on its way. Check your inbox (and spam) — the link expires in 1 hour.';

/** Public: "Forgot password?" on the sign-in page. */
export async function requestPasswordReset(_prev: PasswordFormState, fd: FormData): Promise<PasswordFormState> {
  const parsed = z.string().trim().toLowerCase().max(200).pipe(z.email()).safeParse(fd.get('email'));
  if (!parsed.success) return { error: 'Enter a valid email address.' };
  const email = parsed.data;

  const ip = await clientIp();
  const [byIp, byEmail] = await Promise.all([hit(`reset:ip:${ip}`, 10, HOUR), hit(`reset:email:${email}`, 3, HOUR)]);
  if (!byIp.ok) return { error: 'Too many requests. Please try again later.' };
  if (!byEmail.ok) return { ok: true, message: SENT }; // don't flood an inbox, and don't reveal the limit either

  // Look-up, token and email run after the response is sent, so the response time is
  // the same for known and unknown emails.
  after(async () => {
    const admin = await (await admins()).findOne({ email, active: true }, { projection: { email: 1, name: 1 } });
    if (!admin) {
      await logActivity(null, 'password.reset_unknown', email, ip);
      return;
    }
    const raw = await issueAdminToken(admin._id, 'reset');
    const sent = await sendResetEmail(admin, raw);
    await logActivity(null, sent ? 'password.reset_requested' : 'password.reset_email_failed', email, ip);
  });

  return { ok: true, message: SENT };
}

const SetPasswordInput = z.object({
  token: z.string().max(100),
  password: passwordSchema,
  confirm: z.string().max(200)
}).refine((v) => v.password === v.confirm, { message: 'The passwords do not match.', path: ['confirm'] });

/** Public: the set-password page opened from an invite or reset email. Signs the admin in on success. */
export async function completePasswordSetup(_prev: PasswordFormState, fd: FormData): Promise<PasswordFormState> {
  const ip = await clientIp();
  if (!(await hit(`setpw:ip:${ip}`, 20, 15 * 60)).ok) return { error: 'Too many attempts. Please wait 15 minutes.' };

  // Validate the password first, so a typo doesn't use up the one-time link.
  const parsed = SetPasswordInput.safeParse({ token: fd.get('token'), password: fd.get('password'), confirm: fd.get('confirm') });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const INVALID = 'This link is invalid or has expired. Ask an owner for a new invite, or use "Forgot password" on the sign-in page.';
  const token = await consumeAdminToken(parsed.data.token);
  if (!token) return { error: INVALID };

  // Bumping tokenVersion signs out every existing session (e.g. an attacker's, after a reset).
  const admin = await (await admins()).findOneAndUpdate(
    { _id: token.adminId, active: true },
    {
      $set: { passwordHash: await hashPassword(parsed.data.password), lastLoginAt: new Date() },
      $unset: { invitedAt: '', invitedBy: '' },
      $inc: { tokenVersion: 1 }
    },
    { returnDocument: 'after' }
  );
  if (!admin) return { error: INVALID };

  await startSession(admin);
  await logActivity({ id: admin._id.toHexString(), email: admin.email }, token.purpose === 'invite' ? 'password.invite_accepted' : 'password.reset', undefined, ip);
  redirect('/admin-dashboard');
}
