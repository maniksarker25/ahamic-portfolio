'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowDownIcon, ArrowUpIcon, EyeIcon, EyeOffIcon, ExternalLinkIcon, PencilIcon, SearchIcon } from 'lucide-react';
import { moveDocument, setPublished } from '@/app/actions/admin/content';
import { DeleteDocumentButton } from './DeleteDocumentButton';
import { badge, btn, card, input } from './ui';

export type Row = {
  id: string;
  title: string;
  thumb: string | null;
  columns: string[];
  published: boolean;
  updatedAt: string;
  publicUrl?: string;
};

export function DocumentList({ collection, columns, rows }: { collection: string; columns: string[]; rows: Row[] }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [pending, start] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = query ? rows.filter((r) => [r.title, ...r.columns].join(' ').toLowerCase().includes(query.toLowerCase())) : rows;

  function run(id: string, fn: () => Promise<{ ok: boolean; message?: string }>) {
    setBusyId(id);
    start(async () => {
      const res = await fn();
      if (!res.ok) window.alert(res.message ?? 'Something went wrong.');
      router.refresh();
      setBusyId(null);
    });
  }

  if (!rows.length) {
    return (
      <div className={`${card} p-10 text-center`}>
        <p className="text-sm text-slate-500">Nothing here yet.</p>
        <Link href={`/admin-dashboard/${collection}/new`} className={`${btn.primary} mt-4`}>Create the first one</Link>
      </div>);
  }

  return (
    <div className={card}>
      {rows.length > 8 &&
      <div className="border-b border-slate-100 p-3">
          <div className="relative max-w-xs">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search…" aria-label="Search" className={`${input} pl-9`} />
          </div>
        </div>
      }
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Title</th>
              {columns.map((c) => <th key={c} scope="col" className="hidden px-4 py-3 font-medium md:table-cell">{c}</th>)}
              <th scope="col" className="px-4 py-3 font-medium">Status</th>
              <th scope="col" className="px-4 py-3 text-right font-medium"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((r) => {
              const index = rows.indexOf(r);
              const busy = pending && busyId === r.id;
              return (
                <tr key={r.id} className={busy ? 'opacity-50' : 'hover:bg-slate-50/60'}>
                  <td className="px-4 py-3">
                    <Link href={`/admin-dashboard/${collection}/${r.id}`} className="flex items-center gap-3 font-medium text-slate-900 hover:text-blue-600">
                      {r.thumb ?
                      // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
                      <img src={r.thumb} alt="" className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 object-cover" /> :
                      null}
                      <span className="line-clamp-2">{r.title || '(untitled)'}</span>
                    </Link>
                  </td>
                  {r.columns.map((c, i) => <td key={i} className="hidden px-4 py-3 text-slate-600 md:table-cell">{c}</td>)}
                  <td className="px-4 py-3">
                    <span className={r.published ? badge.green : badge.gray}>{r.published ? 'Published' : 'Hidden'}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end">
                      {!query &&
                      <>
                          <button type="button" className={btn.icon} disabled={index === 0 || pending} onClick={() => run(r.id, () => moveDocument(collection, r.id, 'up'))} aria-label="Move up"><ArrowUpIcon className="h-4 w-4" /></button>
                          <button type="button" className={btn.icon} disabled={index === rows.length - 1 || pending} onClick={() => run(r.id, () => moveDocument(collection, r.id, 'down'))} aria-label="Move down"><ArrowDownIcon className="h-4 w-4" /></button>
                        </>
                      }
                      <button type="button" className={btn.icon} disabled={pending} onClick={() => run(r.id, () => setPublished(collection, r.id, !r.published))} aria-label={r.published ? 'Hide from website' : 'Publish'} title={r.published ? 'Hide from website' : 'Publish'}>
                        {r.published ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                      </button>
                      {r.publicUrl && r.published &&
                      <a href={r.publicUrl} target="_blank" rel="noopener noreferrer" className={btn.icon} aria-label="View on site"><ExternalLinkIcon className="h-4 w-4" /></a>
                      }
                      <Link href={`/admin-dashboard/${collection}/${r.id}`} className={btn.icon} aria-label="Edit"><PencilIcon className="h-4 w-4" /></Link>
                      <DeleteDocumentButton collection={collection} id={r.id} compact label={`"${r.title}"`} />
                    </div>
                  </td>
                </tr>);
            })}
          </tbody>
        </table>
      </div>
    </div>);
}
