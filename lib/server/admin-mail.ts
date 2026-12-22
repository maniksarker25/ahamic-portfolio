import 'server-only';
import { z } from 'zod';
import { getSettings } from '../data';
import { actionEmail, sendEmail } from './email';
import { DASHBOARD_URL, setPasswordUrl } from './admin-tokens';
import { PASSWORD_MIN } from './session';

/** Password rule shared by every place a password is chosen. */
export const passwordSchema = z.string()
  .min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters.`)
  .max(200)
  .refine((p) => /[a-zA-Z]/.test(p) && /[0-9]/.test(p), 'Use both letters and numbers.');

const ROLE_LABEL = { owner: 'an owner', admin: 'an admin' } as const;

export async function sendInviteEmail(to: { email: string; name: string; role: 'owner' | 'admin' }, invitedBy: string, rawToken: string) {
  const { siteName } = await getSettings();
  const { html, text } = actionEmail({
    brand: siteName,
    heading: `You're invited to the ${siteName} dashboard`,
    paragraphs: [
      `Hi ${to.name},`,
      `${invitedBy} has added you as ${ROLE_LABEL[to.role]} of the ${siteName} website dashboard, where you can manage the website's content and enquiries.`,
      'To get started, choose your password. This link works once and expires in 48 hours.',
      `After that, sign in at the dashboard with ${to.email} and your new password.`
    ],
    button: { label: 'Set your password', url: setPasswordUrl(rawToken) },
    links: [{ label: 'Dashboard', url: DASHBOARD_URL }],
    footer: `You received this because an owner of ${siteName} invited ${to.email}. If you weren't expecting it, you can ignore this email.`
  });
  return sendEmail({ to: to.email, subject: `You're invited to the ${siteName} dashboard`, html, text, fromName: siteName });
}

export async function sendResetEmail(to: { email: string; name: string }, rawToken: string) {
  const { siteName } = await getSettings();
  const { html, text } = actionEmail({
    brand: siteName,
    heading: 'Reset your password',
    paragraphs: [
      `Hi ${to.name},`,
      `We received a request to reset the password for your ${siteName} dashboard account. This link works once and expires in 1 hour.`
    ],
    button: { label: 'Choose a new password', url: setPasswordUrl(rawToken) },
    links: [{ label: 'Dashboard', url: DASHBOARD_URL }],
    footer: "If you didn't ask for this, you can ignore this email — your password won't change."
  });
  return sendEmail({ to: to.email, subject: `Reset your ${siteName} dashboard password`, html, text, fromName: siteName });
}
