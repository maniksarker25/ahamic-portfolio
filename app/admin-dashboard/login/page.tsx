import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/admin/LoginForm';
import { AuthShell } from '@/components/admin/AuthShell';
import { getCurrentAdmin } from '@/lib/server/session';

export const metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getCurrentAdmin()) redirect('/admin-dashboard');
  const { next } = await searchParams;

  return (
    <AuthShell
      subtitle="Sign in to manage the website."
      footer={<Link href="/admin-dashboard/forgot-password" className="font-medium text-blue-600 hover:underline">Forgot your password?</Link>}>
      <LoginForm next={typeof next === 'string' ? next : undefined} />
    </AuthShell>
  );
}
