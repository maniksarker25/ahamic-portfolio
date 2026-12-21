import { Sidebar } from '@/components/admin/Sidebar';
import { requireAdmin } from '@/lib/server/session';
import { getCollectionHandle, SYSTEM } from '@/lib/server/mongo';

/** Every dashboard page is behind this check (in addition to proxy.ts and the per-action checks). */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const newLeads = await (await getCollectionHandle(SYSTEM.leads)).countDocuments({ status: 'new' });

  return (
    <div className="min-h-screen">
      <Sidebar admin={admin} newLeads={newLeads} />
      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10">{children}</div>
      </main>
    </div>
  );
}
