import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/admin/PageHeader';
import { DocumentForm } from '@/components/admin/DocumentForm';
import { getCollection } from '@/lib/content/registry';
import { withDefaults } from '@/lib/content/defaults';
import { requireAdmin } from '@/lib/server/session';

type Props = { params: Promise<{ collection: string }> };

export async function generateMetadata({ params }: Props) {
  const config = getCollection((await params).collection);
  return { title: config ? `New ${config.singular.toLowerCase()}` : 'Not found' };
}

export default async function NewDocumentPage({ params }: Props) {
  await requireAdmin();
  const config = getCollection((await params).collection);
  if (!config) notFound();

  const initial = { ...withDefaults<Record<string, unknown>>(config.fields, {}), published: true, order: 0 };
  return (
    <>
      <PageHeader title={`New ${config.singular.toLowerCase()}`} back={{ href: `/admin-dashboard/${config.key}`, label: config.label }} />
      <DocumentForm kind="collection" collection={config.key} id={null} initial={initial} />
    </>
  );
}
