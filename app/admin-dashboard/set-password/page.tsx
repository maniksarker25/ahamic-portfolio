import Link from 'next/link';
import { AuthShell } from '@/components/admin/AuthShell';
import { SetPasswordForm } from '@/components/admin/PasswordForms';
import { peekAdminToken } from '@/lib/server/admin-tokens';
import { card } from '@/components/admin/ui';

export const metadata = { title: 'Set your password' };

/** Opened from an invite or password-reset email. The token is checked here and used up on submit. */
export default async function SetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  const info = typeof token === 'string' ? await peekAdminToken(token) : null;

  if (!info) {
    return (
      <AuthShell subtitle="This link can't be used.">
        <div className={`${card} space-y-3 p-6 text-sm text-slate-600`}>
          <p className="font-medium text-slate-900">This link is invalid or has expired.</p>
          <p>Links work only once: invitations expire after 48 hours and password resets after 1 hour.</p>
          <p>
            Ask an owner to send a new invitation, or{' '}
            <Link href="/admin-dashboard/forgot-password" className="font-medium text-blue-600 hover:underline">request a new reset link</Link>.
          </p>
        </div>
      </AuthShell>
    );
  }

  const invite = info.purpose === 'invite';
  return (
    <AuthShell subtitle={invite ? `Welcome, ${info.name}! Choose a password for ${info.email}.` : `Choose a new password for ${info.email}.`}>
      <SetPasswordForm token={token as string} email={info.email} cta={invite ? 'Set password and sign in' : 'Update password and sign in'} />
    </AuthShell>
  );
}
