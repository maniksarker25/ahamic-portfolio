import { PageHeader } from '@/components/admin/PageHeader';
import { AccountForms } from '@/components/admin/AccountForms';
import { requireAdmin } from '@/lib/server/session';

export const metadata = { title: 'My account' };

export default async function AccountPage() {
  const me = await requireAdmin();
  return (
    <>
      <PageHeader title="My account" description={me.email} />
      <AccountForms name={me.name} />
    </>
  );
}
