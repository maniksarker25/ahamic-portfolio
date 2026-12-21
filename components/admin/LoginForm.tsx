'use client';

import React, { useActionState } from 'react';
import { Loader2Icon, LockIcon } from 'lucide-react';
import { login, type LoginState } from '@/app/actions/admin/auth';
import { btn, card, input, label } from './ui';

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <form action={action} className={`${card} space-y-5 p-6`}>
      {next && <input type="hidden" name="next" value={next} />}
      <div>
        <label htmlFor="email" className={label}>Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" defaultValue={state.email} className={input} autoFocus />
      </div>
      <div>
        <label htmlFor="password" className={label}>Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={input} />
      </div>
      {state.error &&
      <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{state.error}</p>
      }
      <button type="submit" disabled={pending} className={`${btn.primary} w-full`}>
        {pending ? <Loader2Icon className="h-4 w-4 animate-spin" /> : <LockIcon className="h-4 w-4" />}
        Sign in
      </button>
    </form>
  );
}
