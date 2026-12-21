import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRightIcon, ClockIcon } from 'lucide-react';
import { PageHero } from '@/components/shared/PageHero';
import { Section } from '@/components/shared/Section';
import { Reveal } from '@/components/shared/Reveal';
import { CTA } from '@/components/sections/CTA';
import { formatDate, getPublishedBlog, getSettings } from '@/lib/data';
import { readingTime } from '@/lib/markdown';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata() {
  const [s, posts] = await Promise.all([getSettings(), getPublishedBlog()]);
  return pageMetadata({
    title: 'Blog',
    description: `Practical writing on design, engineering, and shipping software, from the ${s.siteName} team.`,
    path: '/blog',
    // An empty listing is thin content: keep it out of search results until there are posts.
    noIndex: posts.length === 0
  });
}

export default async function Blog() {
  const posts = await getPublishedBlog();
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Blog' }]}
        eyebrow="Journal"
        title={<>Ideas from the<br />people who build.</>}
        subtitle="Practical writing on design, engineering, and shipping software that lasts." />

      <Section className="pt-16">
        {posts.length === 0 ?
        <p className="text-center text-muted">Our first articles are on the way.</p> :
        <div className="grid gap-6 md:grid-cols-3">
            {posts.map((post, i) =>
          <Reveal key={post.id} delay={i % 3 * 0.08}>
                <Link href={`/blog/${post.slug}`} className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card transition-colors hover:border-accent/50">
                  {post.cover &&
              <div className="relative aspect-[16/9] overflow-hidden">
                      <Image src={post.cover.url} alt={post.cover.alt || ''} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                    </div>
              }
                  <div className="flex flex-1 flex-col p-7">
                    <div className="flex items-center gap-3 text-xs text-muted">
                      <span className="rounded-full bg-accent/15 px-3 py-1 text-accent-soft">{post.category}</span>
                      <span className="inline-flex items-center gap-1"><ClockIcon className="h-3 w-3" />{readingTime(post.content)}</span>
                      <time dateTime={post.date}>{formatDate(post.date)}</time>
                    </div>
                    <h2 className="mt-5 font-display text-lg font-semibold text-ink">{post.title}</h2>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{post.excerpt}</p>
                    <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-ink">
                      Read article <ArrowUpRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
          )}
          </div>
        }
      </Section>
      <CTA />
    </>);
}
