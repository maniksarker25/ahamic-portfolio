import { PageHeader } from '@/components/admin/PageHeader';
import { AdminsManager } from '@/components/admin/AdminsManager';
import { admins, requireAdmin } from '@/lib/server/session';

export const metadata = { title: 'Admins' };

export default async function AdminsPage() {
  const me = await requireAdmin();
  const list = await (await admins())
    .find({}, { projection: { email: 1, name: 1, role: 1, active: 1, createdAt: 1, lastLoginAt: 1 } })
    .sort({ createdAt: 1 })
    .toArray();

  return (
    <>
      <PageHeader title="Admins" description="People who can sign in to this dashboard. Owners can add and remove admins." />
      <AdminsManager
        meId={me.id}
        canManage={me.role === 'owner'}
        admins={list.map((a) => ({
          id: a._id.toHexString(),
          email: a.email,
          name: a.name,
          role: a.role,
          active: a.active,
          lastLoginAt: a.lastLoginAt?.toISOString() ?? null
        }))} />
    </>
  );
}
