import React from 'react';

/** Centered card layout shared by the sign-in, forgot-password and set-password pages. */
export function AuthShell({ subtitle, children, footer }: { subtitle: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="font-display text-2xl font-semibold text-slate-900">Ahamic <span className="text-blue-600">Admin</span></p>
          <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
        </div>
        {children}
        {footer && <div className="mt-6 text-center text-sm text-slate-500">{footer}</div>}
      </div>
    </main>
  );
}
