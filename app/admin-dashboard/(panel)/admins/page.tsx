import { PageHeader } from '@/components/admin/PageHeader';
import { AdminsManager } from '@/components/admin/AdminsManager';
import { admins, requireAdmin } from '@/lib/server/session';
import { emailConfigured } from '@/lib/server/email';

export const metadata = { title: 'Admins' };

export default async function AdminsPage() {
  const me = await requireAdmin();
  const list = await (await admins())
    .find({}, { projection: { email: 1, name: 1, role: 1, active: 1, createdAt: 1, lastLoginAt: 1, passwordHash: 1 } })
    .sort({ createdAt: 1 })
    .toArray();

  return (
    <>
      <PageHeader title="Admins" description="People who can sign in to this dashboard. Owners invite admins by email; each person chooses their own password." />
      <AdminsManager
        meId={me.id}
        emailReady={emailConfigured()}
        canManage={me.role === 'owner'}
        admins={list.map((a) => ({
          id: a._id.toHexString(),
          email: a.email,
          name: a.name,
          role: a.role,
          active: a.active,
          invited: !a.passwordHash, // only a boolean leaves the server, never the hash
          lastLoginAt: a.lastLoginAt?.toISOString() ?? null
        }))} />
    </>
  );
}
