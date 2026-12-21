import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/admin/LoginForm';
import { getCurrentAdmin } from '@/lib/server/session';

export const metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getCurrentAdmin()) redirect('/admin-dashboard');
  const { next } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="font-display text-2xl font-semibold text-slate-900">Ahamic <span className="text-blue-600">Admin</span></p>
          <p className="mt-2 text-sm text-slate-500">Sign in to manage the website.</p>
        </div>
        <LoginForm next={typeof next === 'string' ? next : undefined} />
        <p className="mt-6 text-center text-xs text-slate-400">Forgot your password? Ask the site owner to reset it.</p>
      </div>
    </main>
  );
}
