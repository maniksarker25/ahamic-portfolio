'use client';

import React, { useActionState } from 'react';
import { KeyRoundIcon, Loader2Icon, MailIcon } from 'lucide-react';
import { completePasswordSetup, requestPasswordReset, type PasswordFormState } from '@/app/actions/admin/password';
import { btn, card, help, input, label } from './ui';

const alertCls = 'rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700';
const okCls = 'rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800';

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<PasswordFormState, FormData>(requestPasswordReset, {});

  if (state.ok) return <div className={`${card} p-6`}><p role="status" className={okCls}>{state.message}</p></div>;

  return (
    <form action={action} className={`${card} space-y-5 p-6`}>
      <div>
        <label htmlFor="email" className={label}>Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" className={input} autoFocus />
        <p className={help}>We will email you a link to choose a new password.</p>
      </div>
      {state.error && <p role="alert" className={alertCls}>{state.error}</p>}
      <button type="submit" disabled={pending} className={`${btn.primary} w-full`}>
        {pending ? <Loader2Icon className="h-4 w-4 animate-spin" /> : <MailIcon className="h-4 w-4" />}
        Send reset link
      </button>
    </form>
  );
}

export function SetPasswordForm({ token, email, cta }: { token: string; email: string; cta: string }) {
  const [state, action, pending] = useActionState<PasswordFormState, FormData>(completePasswordSetup, {});

  return (
    <form action={action} className={`${card} space-y-5 p-6`}>
      <input type="hidden" name="token" value={token} />
      {/* Lets password managers save the new password against the right account. */}
      <input type="email" name="username" value={email} autoComplete="username" readOnly hidden />
      <div>
        <label htmlFor="password" className={label}>New password</label>
        <input id="password" name="password" type="password" required minLength={10} maxLength={200} autoComplete="new-password" className={input} autoFocus />
        <p className={help}>At least 10 characters, with letters and numbers.</p>
      </div>
      <div>
        <label htmlFor="confirm" className={label}>Confirm password</label>
        <input id="confirm" name="confirm" type="password" required minLength={10} maxLength={200} autoComplete="new-password" className={input} />
      </div>
      {state.error && <p role="alert" className={alertCls}>{state.error}</p>}
      <button type="submit" disabled={pending} className={`${btn.primary} w-full`}>
        {pending ? <Loader2Icon className="h-4 w-4 animate-spin" /> : <KeyRoundIcon className="h-4 w-4" />}
        {cta}
      </button>
    </form>
  );
}
