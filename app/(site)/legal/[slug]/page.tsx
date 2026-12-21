import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHero } from '@/components/shared/PageHero';
import { Section } from '@/components/shared/Section';
import { formatDate, getBySlug, getPublished } from '@/lib/data';
import { Markdown } from '@/lib/markdown';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPublished('legal')).map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const doc = await getBySlug('legal', slug);
  if (!doc) return {};
  return pageMetadata({ title: doc.title, description: doc.intro || doc.title, path: `/legal/${doc.slug}` });
}

export default async function Legal({ params }: Props) {
  const { slug } = await params;
  const doc = await getBySlug('legal', slug);
  if (!doc) notFound();

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Legal' }, { label: doc.title }]}
        title={doc.title}
        subtitle={doc.intro || undefined} />

      <Section className="pt-16">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm text-muted">Last updated: {formatDate(doc.updatedAt)}</p>
          <Markdown>{doc.content}</Markdown>
        </div>
      </Section>
    </>);
}
