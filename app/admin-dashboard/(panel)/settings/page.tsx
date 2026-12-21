import { PageHeader } from '@/components/admin/PageHeader';
import { DocumentForm } from '@/components/admin/DocumentForm';
import { getSettingsForEdit } from '@/lib/server/admin-data';
import { requireAdmin } from '@/lib/server/session';

export const metadata = { title: 'Site settings' };

export default async function SettingsPage() {
  await requireAdmin();
  const initial = await getSettingsForEdit();
  return (
    <>
      <PageHeader title="Site settings" description="Company details, home page sections, contact info, forms and SEO. Changes go live as soon as you save." />
      <DocumentForm kind="settings" initial={initial} />
    </>
  );
}
