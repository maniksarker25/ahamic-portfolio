'use client';

import React, { useActionState } from 'react';
import { Loader2Icon } from 'lucide-react';
import { changePassword, signOutEverywhere, updateProfile, type FormResult } from '@/app/actions/admin/account';
import { btn, card, help, input, label } from './ui';

function Result({ state }: { state: FormResult }) {
  if (state.error) return <p role="alert" className="text-sm text-red-600">{state.error}</p>;
  if (state.message) return <p role="status" className="text-sm text-emerald-700">{state.message}</p>;
  return null;
}

export function AccountForms({ name }: { name: string }) {
  const [profile, profileAction, profilePending] = useActionState<FormResult, FormData>(updateProfile, {});
  const [pw, pwAction, pwPending] = useActionState<FormResult, FormData>(changePassword, {});

  return (
    <div className="grid max-w-2xl gap-6">
      <form action={profileAction} className={`${card} space-y-4 p-6`}>
        <h2 className="text-base font-semibold text-slate-900">Profile</h2>
        <div>
          <label htmlFor="name" className={label}>Name</label>
          <input id="name" name="name" defaultValue={name} required maxLength={80} className={input} />
        </div>
        <Result state={profile} />
        <button type="submit" disabled={profilePending} className={btn.primary}>{profilePending && <Loader2Icon className="h-4 w-4 animate-spin" />} Save</button>
      </form>

      <form action={pwAction} className={`${card} space-y-4 p-6`}>
        <h2 className="text-base font-semibold text-slate-900">Change password</h2>
        <div>
          <label htmlFor="current" className={label}>Current password</label>
          <input id="current" name="current" type="password" required autoComplete="current-password" className={input} />
        </div>
        <div>
          <label htmlFor="next" className={label}>New password</label>
          <input id="next" name="next" type="password" required minLength={10} autoComplete="new-password" className={input} />
          <p className={help}>At least 10 characters, with letters and numbers.</p>
        </div>
        <div>
          <label htmlFor="confirm" className={label}>Confirm new password</label>
          <input id="confirm" name="confirm" type="password" required autoComplete="new-password" className={input} />
        </div>
        <Result state={pw} />
        <button type="submit" disabled={pwPending} className={btn.primary}>{pwPending && <Loader2Icon className="h-4 w-4 animate-spin" />} Update password</button>
      </form>

      <form action={signOutEverywhere} className={`${card} space-y-3 p-6`}>
        <h2 className="text-base font-semibold text-slate-900">Sessions</h2>
        <p className="text-sm text-slate-500">Lost a device or signed in somewhere public? This signs you out on every device, including this one.</p>
        <button type="submit" className={btn.danger}>Sign out everywhere</button>
      </form>
    </div>
  );
}
