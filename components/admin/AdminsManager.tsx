'use client';

import React, { useActionState, useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { CheckIcon, CopyIcon, Loader2Icon, MailIcon, Trash2Icon, UserPlusIcon } from 'lucide-react';
import { createAdmin, deleteAdmin, sendAccessLink, setAdminActive, type FormResult } from '@/app/actions/admin/account';
import { badge, btn, card, help, input, label } from './ui';

type AdminRow = { id: string; email: string; name: string; role: 'owner' | 'admin'; active: boolean; invited: boolean; lastLoginAt: string | null };

/** Result message; when an email couldn't be sent it carries the one-time link to share by hand. */
function Notice({ result }: { result: FormResult }) {
  const [copied, setCopied] = useState(false);
  if (result.error) return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{result.error}</p>;
  if (!result.message) return null;
  return (
    <div role="status" className={`rounded-xl border px-3.5 py-2.5 text-sm ${result.link ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}>
      <p>{result.message}</p>
      {result.link &&
      <div className="mt-2 flex items-center gap-2">
          <input readOnly value={result.link} aria-label="One-time link" className={`${input} font-mono text-xs`} onFocus={(e) => e.currentTarget.select()} />
          <button type="button" className={btn.secondary} onClick={async () => {
          await navigator.clipboard.writeText(result.link!);
          setCopied(true);
        }}>{copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />} {copied ? 'Copied' : 'Copy'}</button>
        </div>
      }
    </div>
  );
}

export function AdminsManager({ admins, meId, canManage, emailReady }: { admins: AdminRow[]; meId: string; canManage: boolean; emailReady: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [created, createAction, creating] = useActionState<FormResult, FormData>(createAdmin, {});
  const [rowResult, setRowResult] = useState<FormResult>({});
  const formRef = React.useRef<HTMLFormElement>(null);

  // Clear the invite form after a successful invite.
  useEffect(() => {
    if (created.ok) formRef.current?.reset();
  }, [created]);

  const run = (fn: () => Promise<FormResult>, alertOnly = false) => start(async () => {
    const res = await fn();
    if (alertOnly && res.error) window.alert(res.error);
    else if (!alertOnly) setRowResult(res);
    router.refresh();
  });

  return (
    <div className="space-y-6">
      <Notice result={rowResult} />

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Admin</th>
              <th scope="col" className="px-4 py-3 font-medium">Role</th>
              <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">Last sign-in</th>
              <th scope="col" className="px-4 py-3 font-medium">Status</th>
              {canManage && <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody className={`divide-y divide-slate-100 ${pending ? 'opacity-60' : ''}`}>
            {admins.map((a) =>
            <tr key={a.id}>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{a.name}{a.id === meId && <span className="text-slate-400"> (you)</span>}</p>
                  <p className="text-xs text-slate-500">{a.email}</p>
                </td>
                <td className="px-4 py-3"><span className={a.role === 'owner' ? badge.blue : badge.gray}>{a.role}</span></td>
                <td className="hidden px-4 py-3 text-slate-600 sm:table-cell">{a.lastLoginAt ? new Date(a.lastLoginAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : 'Never'}</td>
                <td className="px-4 py-3">
                  {!a.active ? <span className={badge.red}>Disabled</span> : a.invited ? <span className={badge.amber}>Invited</span> : <span className={badge.green}>Active</span>}
                </td>
                {canManage &&
              <td className="px-4 py-3">
                    {a.id !== meId &&
                <div className="flex justify-end gap-1">
                        {a.active &&
                  <button
                    type="button"
                    className={`${btn.secondary} whitespace-nowrap px-3 py-1.5 text-xs`}
                    disabled={pending}
                    title={a.invited ? 'Email a new invitation link' : 'Email a one-time link to choose a new password'}
                    onClick={() => run(() => sendAccessLink(a.id))}>
                            <MailIcon className="h-3.5 w-3.5" /> {a.invited ? 'Resend invite' : 'Send reset link'}
                          </button>
                  }
                        <button type="button" className={`${btn.secondary} px-3 py-1.5 text-xs`} disabled={pending} onClick={() => run(() => setAdminActive(a.id, !a.active), true)}>
                          {a.active ? 'Disable' : 'Enable'}
                        </button>
                        <button type="button" className={`${btn.icon} hover:bg-red-50 hover:text-red-600`} disabled={pending} aria-label={`Delete ${a.email}`} onClick={() => {
                    if (window.confirm(`Remove ${a.email}? They will lose access immediately.`)) run(() => deleteAdmin(a.id), true);
                  }}><Trash2Icon className="h-4 w-4" /></button>
                      </div>
                }
                  </td>
              }
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {canManage ?
      <form ref={formRef} action={createAction} className={`${card} max-w-2xl space-y-4 p-6`}>
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900"><UserPlusIcon className="h-4 w-4" /> Invite an admin</h2>
            <p className={help}>
              They get an email with a link to the dashboard and a one-time link (valid 48 hours) to choose their own password.
              {!emailReady && ' Email is not set up yet (RESEND_API_KEY), so you will get the link to share with them yourself.'}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="new-name" className={label}>Name</label><input id="new-name" name="name" required maxLength={80} className={input} /></div>
            <div><label htmlFor="new-email" className={label}>Email</label><input id="new-email" name="email" type="email" required className={input} autoComplete="off" /></div>
            <div className="sm:col-span-2">
              <label htmlFor="new-role" className={label}>Role</label>
              <select id="new-role" name="role" defaultValue="admin" className={input}>
                <option value="admin">Admin — manages content and leads</option>
                <option value="owner">Owner — also manages admins</option>
              </select>
            </div>
          </div>
          <Notice key={JSON.stringify(created)} result={created} />
          <button type="submit" disabled={creating} className={btn.primary}>
            {creating ? <Loader2Icon className="h-4 w-4 animate-spin" /> : <MailIcon className="h-4 w-4" />} Send invitation
          </button>
        </form> :
      <p className="text-sm text-slate-500">Only owners can invite or remove admins.</p>
      }
    </div>
  );
}
