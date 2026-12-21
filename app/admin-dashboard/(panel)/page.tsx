import Link from 'next/link';
import { AlertTriangleIcon, ArrowRightIcon, CheckCircle2Icon, InboxIcon } from 'lucide-react';
import { PageHeader } from '@/components/admin/PageHeader';
import { badge, card } from '@/components/admin/ui';
import { COLLECTIONS } from '@/lib/content/registry';
import { getDb, SYSTEM, SETTINGS_ID } from '@/lib/server/mongo';
import { requireAdmin } from '@/lib/server/session';
import { cloudinaryEnv } from '@/lib/server/env';
import type { ActivityDoc } from '@/lib/server/activity';

export const metadata = { title: 'Overview' };

const when = (d: Date) => d.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

export default async function Overview({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const admin = await requireAdmin();
  const { error } = await searchParams;
  const db = await getDb();

  const [counts, newLeads, recentLeads, activity, settings] = await Promise.all([
    Promise.all(COLLECTIONS.map(async (c) => ({
      config: c,
      total: await db.collection(c.key).countDocuments(),
      published: await db.collection(c.key).countDocuments({ published: true })
    }))),
    db.collection(SYSTEM.leads).countDocuments({ status: 'new' }),
    db.collection(SYSTEM.leads).find({}).sort({ createdAt: -1 }).limit(5).toArray(),
    db.collection<ActivityDoc>(SYSTEM.activity).find({}).sort({ createdAt: -1 }).limit(10).toArray(),
    db.collection(SYSTEM.settings).findOne({ _id: SETTINGS_ID as never }, { projection: { _id: 1 } })]);

  const checks = [
    { ok: Boolean(settings), text: 'Site settings saved', href: '/admin-dashboard/settings' },
    { ok: Boolean(cloudinaryEnv()), text: 'Image uploads (Cloudinary) configured', help: 'Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET on the server.' },
    { ok: Boolean(process.env.RESEND_API_KEY), text: 'Email notifications (Resend) configured', help: 'Optional. Leads are always saved here; set RESEND_API_KEY to also get an email.' },
    { ok: counts.find((c) => c.config.key === 'testimonials')!.published > 0, text: 'At least one real testimonial published', href: '/admin-dashboard/testimonials' },
    { ok: counts.find((c) => c.config.key === 'projects')!.published > 0, text: 'Portfolio projects published', href: '/admin-dashboard/projects' }];

  return (
    <>
      <PageHeader title={`Welcome back, ${admin.name.split(' ')[0]}`} description="Everything on the website is managed from here." />

      {error === 'forbidden' &&
      <p role="alert" className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">Only an owner can manage admins.</p>
      }

      <div className="grid gap-6 lg:grid-cols-3">
        <Link href="/admin-dashboard/leads" className={`${card} flex items-center gap-4 p-5 transition hover:border-blue-300`}>
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-600"><InboxIcon className="h-5 w-5" /></span>
          <div className="flex-1">
            <p className="text-2xl font-semibold text-slate-900">{newLeads}</p>
            <p className="text-sm text-slate-500">New leads</p>
          </div>
          <ArrowRightIcon className="h-4 w-4 text-slate-400" />
        </Link>

        <div className={`${card} p-5 lg:col-span-2`}>
          <h2 className="text-sm font-semibold text-slate-900">Setup checklist</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {checks.map((c) =>
            <li key={c.text} className="flex items-start gap-2 text-sm">
                {c.ok ? <CheckCircle2Icon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> : <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />}
                <span className={c.ok ? 'text-slate-600' : 'text-slate-900'}>
                  {c.href && !c.ok ? <Link href={c.href} className="underline-offset-2 hover:underline">{c.text}</Link> : c.text}
                  {!c.ok && c.help && <span className="block text-xs text-slate-500">{c.help}</span>}
                </span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <h2 className="mb-3 mt-10 text-sm font-semibold uppercase tracking-wider text-slate-500">Content</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {counts.map(({ config, total, published }) =>
        <Link key={config.key} href={`/admin-dashboard/${config.key}`} className={`${card} p-4 transition hover:border-blue-300`}>
            <p className="text-sm font-medium text-slate-900">{config.label}</p>
            <p className="mt-1 text-xs text-slate-500">{published} published{total > published ? ` · ${total - published} hidden` : ''}</p>
          </Link>
        )}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className={`${card} p-5`}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Latest leads</h2>
            <Link href="/admin-dashboard/leads" className="text-xs font-medium text-blue-600 hover:underline">View all</Link>
          </div>
          {recentLeads.length === 0 ? <p className="mt-4 text-sm text-slate-500">No submissions yet.</p> :
          <ul className="mt-3 divide-y divide-slate-100">
              {recentLeads.map((l) =>
            <li key={String(l._id)} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">{l.name || l.email}</p>
                    <p className="truncate text-xs text-slate-500">{l.type} · {when(l.createdAt)}</p>
                  </div>
                  <span className={l.status === 'new' ? badge.blue : badge.gray}>{l.status}</span>
                </li>
            )}
            </ul>
          }
        </section>

        <section className={`${card} p-5`}>
          <h2 className="text-sm font-semibold text-slate-900">Recent activity</h2>
          {activity.length === 0 ? <p className="mt-4 text-sm text-slate-500">No activity yet.</p> :
          <ul className="mt-3 divide-y divide-slate-100">
              {activity.map((a) =>
            <li key={String(a._id)} className="py-2.5 text-sm">
                  <p className="text-slate-900">
                    <span className="font-medium">{a.adminEmail || 'Someone'}</span>{' '}
                    <span className={a.action === 'login.failed' ? 'text-red-600' : 'text-slate-600'}>{a.action.replace('.', ' → ')}</span>
                    {a.target && <span className="text-slate-500"> · {a.target}</span>}
                  </p>
                  <p className="text-xs text-slate-400">{when(a.createdAt)}{a.ip ? ` · ${a.ip}` : ''}</p>
                </li>
            )}
            </ul>
          }
        </section>
      </div>
    </>
  );
}
