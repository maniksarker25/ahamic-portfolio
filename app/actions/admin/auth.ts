'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { admins, clientIp, endSession, getCurrentAdmin, startSession, verifyPassword } from '@/lib/server/session';
import { hit, isLimited, reset } from '@/lib/server/rate-limit';
import { logActivity } from '@/lib/server/activity';

export type LoginState = { error?: string; email?: string };

const LoginInput = z.object({
  email: z.string().trim().toLowerCase().max(200).pipe(z.email()),
  password: z.string().min(1).max(200),
  next: z.string().max(300).optional()
});

const WINDOW = 15 * 60; // seconds
const MAX_PER_ACCOUNT = 5;
const MAX_PER_IP = 20;
const GENERIC_ERROR = 'Incorrect email or password.';

/** Only allow redirects back into the dashboard (prevents open redirects via ?next=). */
function safeNext(next: string | undefined) {
  return next && /^\/admin-dashboard(\/[\w\-/]*)?$/.test(next) && !next.startsWith('/admin-dashboard/login') ? next : '/admin-dashboard';
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = LoginInput.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    next: formData.get('next') || undefined
  });
  const typedEmail = String(formData.get('email') ?? '').slice(0, 200);
  if (!parsed.success) return { error: GENERIC_ERROR, email: typedEmail };

  const { email, password, next } = parsed.data;
  const ip = await clientIp();
  const ipKey = `login:ip:${ip}`;
  const accountKey = `login:account:${email}`;

  if (await isLimited(ipKey, MAX_PER_IP) || await isLimited(accountKey, MAX_PER_ACCOUNT)) {
    return { error: 'Too many failed attempts. Please wait 15 minutes and try again.', email };
  }

  const col = await admins();
  const admin = await col.findOne({ email, active: true });
  const ok = await verifyPassword(password, admin?.passwordHash); // runs bcrypt even when the email is unknown

  if (!admin || !ok) {
    await Promise.all([hit(ipKey, MAX_PER_IP, WINDOW), hit(accountKey, MAX_PER_ACCOUNT, WINDOW)]);
    await logActivity(null, 'login.failed', email, ip);
    return { error: GENERIC_ERROR, email };
  }

  await reset(accountKey);
  await col.updateOne({ _id: admin._id }, { $set: { lastLoginAt: new Date() } });
  await startSession(admin);
  await logActivity({ id: admin._id.toHexString(), email: admin.email }, 'login', undefined, ip);
  redirect(safeNext(next));
}

export async function logout() {
  const admin = await getCurrentAdmin();
  await endSession();
  if (admin) await logActivity(admin, 'logout');
  redirect('/admin-dashboard/login');
}
