import Link from 'next/link';
import { DownloadIcon } from 'lucide-react';
import { PageHeader } from '@/components/admin/PageHeader';
import { LeadsTable } from '@/components/admin/LeadsTable';
import { btn } from '@/components/admin/ui';
import { LEAD_STATUSES, LEAD_TYPES } from '@/lib/content/registry';
import type { Lead } from '@/lib/content/types';
import { getCollectionHandle, SYSTEM } from '@/lib/server/mongo';
import { serialize } from '@/lib/server/serialize';
import { requireAdmin } from '@/lib/server/session';
import { cn } from '@/lib/cn';

export const metadata = { title: 'Leads' };

const PAGE_SIZE = 50;

type Search = { status?: string; type?: string; page?: string };

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdmin();
  const sp = await searchParams;
  // Only whitelisted values ever reach the query.
  const status = LEAD_STATUSES.find((s) => s === sp.status);
  const type = LEAD_TYPES.find((t) => t === sp.type);
  const page = Math.max(1, Math.min(1000, Number.parseInt(sp.page ?? '1', 10) || 1));

  const filter = { ...(status ? { status } : {}), ...(type ? { type } : {}) };
  const col = await getCollectionHandle(SYSTEM.leads);
  const [docs, total] = await Promise.all([
    col.find(filter).sort({ createdAt: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).toArray(),
    col.countDocuments(filter)]);
  const leads = docs.map((d) => serialize<Lead>(d));
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const href = (next: Search) => {
    const q = new URLSearchParams(Object.entries({ status, type, ...next }).filter(([, v]) => v) as [string, string][]);
    return `/admin-dashboard/leads${q.size ? `?${q}` : ''}`;
  };
  const chip = (active: boolean) => cn('rounded-full border px-3 py-1 text-xs font-medium', active ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300');

  return (
    <>
      <PageHeader
        title="Leads"
        description="Every contact, booking and newsletter submission from the website."
        actions={<a href={`/admin-dashboard/leads/export${status || type ? `?${new URLSearchParams({ ...(status ? { status } : {}), ...(type ? { type } : {}) })}` : ''}`} className={btn.secondary}><DownloadIcon className="h-4 w-4" /> Export CSV</a>} />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Link href={href({ type: undefined, page: undefined })} className={chip(!type)}>All types</Link>
        {LEAD_TYPES.map((t) => <Link key={t} href={href({ type: t, page: undefined })} className={chip(type === t)}>{t}</Link>)}
        <span className="mx-2 h-4 w-px bg-slate-200" />
        <Link href={href({ status: undefined, page: undefined })} className={chip(!status)}>Any status</Link>
        {LEAD_STATUSES.map((s) => <Link key={s} href={href({ status: s, page: undefined })} className={chip(status === s)}>{s}</Link>)}
      </div>

      <LeadsTable leads={leads} />

      {pages > 1 &&
      <nav aria-label="Pagination" className="mt-6 flex items-center justify-between text-sm text-slate-600">
          <span>Page {page} of {pages} · {total} leads</span>
          <div className="flex gap-2">
            {page > 1 && <Link href={href({ page: String(page - 1) })} className={btn.secondary}>Previous</Link>}
            {page < pages && <Link href={href({ page: String(page + 1) })} className={btn.secondary}>Next</Link>}
          </div>
        </nav>
      }
    </>
  );
}
