import { LEAD_STATUSES, LEAD_TYPES } from '@/lib/content/registry';
import { getCollectionHandle, SYSTEM } from '@/lib/server/mongo';
import { getCurrentAdmin } from '@/lib/server/session';
import { logActivity } from '@/lib/server/activity';

/** CSV cell: quoted, and prefixed when it starts like a formula so spreadsheets don't execute it. */
function cell(value: unknown): string {
  let s = value instanceof Date ? value.toISOString() : String(value ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) return new Response('Unauthorized', { status: 401 });

  const url = new URL(request.url);
  const status = LEAD_STATUSES.find((s) => s === url.searchParams.get('status'));
  const type = LEAD_TYPES.find((t) => t === url.searchParams.get('type'));

  const docs = await (await getCollectionHandle(SYSTEM.leads))
    .find({ ...(status ? { status } : {}), ...(type ? { type } : {}) })
    .sort({ createdAt: -1 })
    .limit(10_000)
    .toArray();

  const cols = ['createdAt', 'type', 'status', 'name', 'email', 'phone', 'company', 'budget', 'slot', 'message', 'note'];
  const csv = [cols.join(','), ...docs.map((d) => cols.map((c) => cell(d[c])).join(','))].join('\r\n');
  await logActivity(admin, 'leads.export', `${docs.length} rows`);

  return new Response('\uFEFF' + csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'private, no-store'
    }
  });
}
