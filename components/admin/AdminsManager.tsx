'use client';

import React, { useActionState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRoundIcon, Loader2Icon, Trash2Icon, UserPlusIcon } from 'lucide-react';
import { createAdmin, deleteAdmin, resetAdminPassword, setAdminActive, type FormResult } from '@/app/actions/admin/account';
import { badge, btn, card, help, input, label } from './ui';

type AdminRow = { id: string; email: string; name: string; role: 'owner' | 'admin'; active: boolean; lastLoginAt: string | null };

export function AdminsManager({ admins, meId, canManage }: { admins: AdminRow[]; meId: string; canManage: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [created, createAction, creating] = useActionState<FormResult, FormData>(createAdmin, {});

  const run = (fn: () => Promise<FormResult>) => start(async () => {
    const res = await fn();
    if (res.error) window.alert(res.error);
    else if (res.message) window.alert(res.message);
    router.refresh();
  });

  return (
    <div className="space-y-6">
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
                <td className="px-4 py-3"><span className={a.active ? badge.green : badge.red}>{a.active ? 'Active' : 'Disabled'}</span></td>
                {canManage &&
              <td className="px-4 py-3">
                    {a.id !== meId &&
                <div className="flex justify-end gap-1">
                        <button type="button" className={`${btn.secondary} px-3 py-1.5 text-xs`} disabled={pending} onClick={() => run(() => setAdminActive(a.id, !a.active))}>
                          {a.active ? 'Disable' : 'Enable'}
                        </button>
                        <button type="button" className={btn.icon} disabled={pending} aria-label={`Reset password for ${a.email}`} title="Reset password" onClick={() => {
                    const pw = window.prompt(`New password for ${a.email} (min 10 characters, letters and numbers):`);
                    if (pw) run(() => resetAdminPassword(a.id, pw));
                  }}><KeyRoundIcon className="h-4 w-4" /></button>
                        <button type="button" className={`${btn.icon} hover:bg-red-50 hover:text-red-600`} disabled={pending} aria-label={`Delete ${a.email}`} onClick={() => {
                    if (window.confirm(`Remove ${a.email}? They will lose access immediately.`)) run(() => deleteAdmin(a.id));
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
      <form action={createAction} className={`${card} max-w-2xl space-y-4 p-6`}>
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900"><UserPlusIcon className="h-4 w-4" /> Add an admin</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="new-name" className={label}>Name</label><input id="new-name" name="name" required maxLength={80} className={input} /></div>
            <div><label htmlFor="new-email" className={label}>Email</label><input id="new-email" name="email" type="email" required className={input} autoComplete="off" /></div>
            <div>
              <label htmlFor="new-password" className={label}>Temporary password</label>
              <input id="new-password" name="password" type="password" required minLength={10} className={input} autoComplete="new-password" />
              <p className={help}>Share it privately; they should change it after signing in.</p>
            </div>
            <div>
              <label htmlFor="new-role" className={label}>Role</label>
              <select id="new-role" name="role" defaultValue="admin" className={input}>
                <option value="admin">Admin — manages content and leads</option>
                <option value="owner">Owner — also manages admins</option>
              </select>
            </div>
          </div>
          {created.error && <p role="alert" className="text-sm text-red-600">{created.error}</p>}
          {created.message && <p role="status" className="text-sm text-emerald-700">{created.message}</p>}
          <button type="submit" disabled={creating} className={btn.primary}>{creating && <Loader2Icon className="h-4 w-4 animate-spin" />} Add admin</button>
        </form> :
      <p className="text-sm text-slate-500">Only owners can add or remove admins.</p>
      }
    </div>
  );
}
