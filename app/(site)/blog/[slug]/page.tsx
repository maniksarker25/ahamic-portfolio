import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeftIcon } from 'lucide-react';
import { PageHero } from '@/components/shared/PageHero';
import { Section } from '@/components/shared/Section';
import { CTA } from '@/components/sections/CTA';
import { formatDate, getBySlug, getPublished, getSettings } from '@/lib/data';
import { Markdown, readingTime } from '@/lib/markdown';
import { pageMetadata, SITE_URL } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPublished('blog')).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBySlug('blog', slug);
  if (!post) return {};
  const meta = await pageMetadata({ title: post.title, description: post.excerpt, path: `/blog/${post.slug}`, image: post.cover, type: 'article' });
  return { ...meta, openGraph: { ...meta.openGraph, type: 'article', publishedTime: post.date, modifiedTime: post.updatedAt } };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const [post, s] = await Promise.all([getBySlug('blog', slug), getSettings()]);
  if (!post) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.updatedAt,
    ...(post.cover ? { image: post.cover.url } : {}),
    author: post.author ? { '@type': 'Person', name: post.author } : { '@type': 'Organization', name: s.siteName },
    publisher: { '@id': `${SITE_URL}/#organization` },
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <PageHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Blog', to: '/blog' }, { label: post.category }]}
        eyebrow={`${post.category} · ${readingTime(post.content)} read`}
        title={post.title}
        subtitle={post.excerpt} />

      <Section className="pt-16">
        <article className="mx-auto max-w-3xl">
          <p className="text-sm text-muted">
            {post.author && <>By <span className="text-ink">{post.author}</span> · </>}
            <time dateTime={post.date}>{formatDate(post.date)}</time>
          </p>
          {post.cover &&
          <Image src={post.cover.url} alt={post.cover.alt || ''} width={post.cover.width} height={post.cover.height} priority sizes="(min-width: 768px) 768px, 100vw" className="mt-8 h-auto w-full rounded-3xl border border-border" />
          }
          <div className="mt-6">
            <Markdown>{post.content}</Markdown>
          </div>
          <Link href="/blog" className="mt-14 inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-ink hover:border-accent/60">
            <ArrowLeftIcon className="h-4 w-4" /> All articles
          </Link>
        </article>
      </Section>
      <CTA />
    </>);
}
