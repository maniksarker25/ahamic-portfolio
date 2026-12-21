import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/admin/PageHeader';
import { DocumentForm } from '@/components/admin/DocumentForm';
import { getCollection } from '@/lib/content/registry';
import { formValues, getDocument } from '@/lib/server/admin-data';
import { requireAdmin } from '@/lib/server/session';

type Props = { params: Promise<{ collection: string; id: string }> };

export async function generateMetadata({ params }: Props) {
  const { collection } = await params;
  const config = getCollection(collection);
  return { title: config ? `Edit ${config.singular.toLowerCase()}` : 'Not found' };
}

export default async function EditDocumentPage({ params }: Props) {
  await requireAdmin();
  const { collection, id } = await params;
  const config = getCollection(collection);
  const doc = config ? await getDocument(collection, id) : null;
  if (!config || !doc) notFound();

  const updated = doc.updatedAt ? new Date(String(doc.updatedAt)).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : null;
  return (
    <>
      <PageHeader
        title={String(doc[config.titleField] || `Edit ${config.singular.toLowerCase()}`)}
        description={updated ? `Last saved ${updated}` : undefined}
        back={{ href: `/admin-dashboard/${config.key}`, label: config.label }} />
      {/* key: remount the form when switching documents so state never leaks between them */}
      <DocumentForm key={id} kind="collection" collection={config.key} id={id} initial={formValues(doc)} publicUrl={config.publicPath?.(doc)} />
    </>
  );
}
