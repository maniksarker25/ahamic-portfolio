'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDownIcon, Loader2Icon, MailIcon, PhoneIcon, Trash2Icon } from 'lucide-react';
import { deleteLead, updateLead } from '@/app/actions/admin/leads';
import { LEAD_STATUSES } from '@/lib/content/registry';
import type { Lead } from '@/lib/content/types';
import { badge, btn, card, input } from './ui';
import { cn } from '@/lib/cn';

const STATUS_BADGE: Record<Lead['status'], string> = {
  new: badge.blue, contacted: badge.amber, won: badge.green, lost: badge.gray, spam: badge.red
};

function LeadRow({ lead }: { lead: Lead }) {
  const router = useRouter();
  const [open, setOpen] = useState(lead.status === 'new');
  const [status, setStatus] = useState(lead.status);
  const [note, setNote] = useState(lead.note ?? '');
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(false);

  const save = (next: { status?: Lead['status']; note?: string }) => start(async () => {
    const res = await updateLead(lead.id, { status: next.status ?? status, note: next.note ?? note });
    if (!res.ok) window.alert(res.error);
    else {
      setSaved(true);
      router.refresh();
    }
  });

  const remove = () => {
    if (!window.confirm('Delete this lead permanently?')) return;
    start(async () => {
      await deleteLead(lead.id);
      router.refresh();
    });
  };

  const created = new Date(lead.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  const subject = encodeURIComponent(lead.type === 'booking' ? `Your consultation request (${lead.slot})` : 'Re: your enquiry');

  return (
    <li className={cn(card, 'overflow-hidden', pending && 'opacity-60')}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center gap-4 px-5 py-4 text-left hover:bg-slate-50/60">
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-slate-900">{lead.name || lead.email}</p>
          <p className="truncate text-xs text-slate-500">{lead.type} · {lead.email} · {created}</p>
        </div>
        <span className={STATUS_BADGE[status]}>{status}</span>
        <ChevronDownIcon className={cn('h-4 w-4 text-slate-400 transition', open && 'rotate-180')} />
      </button>

      {open &&
      <div className="space-y-4 border-t border-slate-100 px-5 py-4 text-sm">
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {[['Company', lead.company], ['Phone', lead.phone], ['Budget', lead.budget], ['Requested slot', lead.slot]].filter(([, v]) => v).map(([k, v]) =>
          <div key={k}><dt className="text-xs text-slate-500">{k}</dt><dd className="text-slate-900">{v}</dd></div>
          )}
          </dl>
          {lead.message && <p className="whitespace-pre-line rounded-xl bg-slate-50 p-4 text-slate-800">{lead.message}</p>}
          {!lead.emailed && lead.type !== 'newsletter' && <p className="text-xs text-amber-700">Email notification was not sent for this lead.</p>}

          <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
            <div>
              <label htmlFor={`status-${lead.id}`} className="mb-1 block text-xs font-medium text-slate-700">Status</label>
              <select id={`status-${lead.id}`} value={status} onChange={(e) => {const s = e.target.value as Lead['status'];setStatus(s);save({ status: s });}} className={input}>
                {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor={`note-${lead.id}`} className="mb-1 block text-xs font-medium text-slate-700">Internal note</label>
              <textarea id={`note-${lead.id}`} rows={2} maxLength={2000} value={note} onChange={(e) => {setNote(e.target.value);setSaved(false);}} onBlur={() => note !== (lead.note ?? '') && save({ note })} className={input} placeholder="Only visible to admins" />
              {saved && <p className="mt-1 text-xs text-emerald-700">Saved.</p>}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <a href={`mailto:${lead.email}?subject=${subject}`} className={btn.primary}><MailIcon className="h-4 w-4" /> Reply by email</a>
            {lead.phone && <a href={`tel:${lead.phone}`} className={btn.secondary}><PhoneIcon className="h-4 w-4" /> Call</a>}
            <button type="button" onClick={remove} disabled={pending} className={btn.danger}>
              {pending ? <Loader2Icon className="h-4 w-4 animate-spin" /> : <Trash2Icon className="h-4 w-4" />} Delete
            </button>
          </div>
        </div>
      }
    </li>);
}

export function LeadsTable({ leads }: { leads: Lead[] }) {
  if (!leads.length) return <div className={`${card} p-10 text-center text-sm text-slate-500`}>No leads match these filters.</div>;
  return <ul className="space-y-3">{leads.map((l) => <LeadRow key={l.id} lead={l} />)}</ul>;
}
