import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AuthShell } from '@/components/admin/AuthShell';
import { ForgotPasswordForm } from '@/components/admin/PasswordForms';
import { getCurrentAdmin } from '@/lib/server/session';

export const metadata = { title: 'Forgot password' };

export default async function ForgotPasswordPage() {
  if (await getCurrentAdmin()) redirect('/admin-dashboard/account');
  return (
    <AuthShell
      subtitle="Reset your dashboard password."
      footer={<Link href="/admin-dashboard/login" className="font-medium text-blue-600 hover:underline">Back to sign in</Link>}>
      <ForgotPasswordForm />
    </AuthShell>
  );
}
