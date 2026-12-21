import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PlusIcon } from 'lucide-react';
import { PageHeader } from '@/components/admin/PageHeader';
import { DocumentList, type Row } from '@/components/admin/DocumentList';
import { btn } from '@/components/admin/ui';
import { getCollection } from '@/lib/content/registry';
import { display, listDocuments } from '@/lib/server/admin-data';
import { requireAdmin } from '@/lib/server/session';

type Props = { params: Promise<{ collection: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: getCollection((await params).collection)?.label ?? 'Not found' };
}

export default async function CollectionPage({ params }: Props) {
  await requireAdmin();
  const config = getCollection((await params).collection);
  if (!config) notFound();

  const docs = await listDocuments(config);
  const imageField = config.fields.find((f) => f.type === 'image');
  const labels = config.columns.map((c) => config.fields.find((f) => f.name === c)?.label ?? c);
  const rows: Row[] = docs.map((d) => {
    const img = imageField ? d[imageField.name] as { url?: string } | null : null;
    return {
      id: d.id,
      title: String(d[config.titleField] ?? ''),
      thumb: img?.url ?? null,
      columns: config.columns.map((c) => display(d[c])),
      published: d.published !== false,
      updatedAt: String(d.updatedAt ?? ''),
      publicUrl: config.publicPath?.(d)
    };
  });

  return (
    <>
      <PageHeader
        title={config.label}
        description={config.description}
        actions={<Link href={`/admin-dashboard/${config.key}/new`} className={btn.primary}><PlusIcon className="h-4 w-4" /> New {config.singular.toLowerCase()}</Link>} />
      <DocumentList collection={config.key} columns={labels} rows={rows} />
    </>
  );
}
