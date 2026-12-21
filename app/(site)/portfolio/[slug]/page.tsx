import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeftIcon, ArrowUpRightIcon, QuoteIcon } from 'lucide-react';
import { PageHero } from '@/components/shared/PageHero';
import { Section, SectionHeading } from '@/components/shared/Section';
import { Reveal } from '@/components/shared/Reveal';
import { CTA } from '@/components/sections/CTA';
import { getBySlug, getPublished } from '@/lib/data';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPublished('projects')).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getBySlug('projects', slug);
  if (!project) return {};
  return pageMetadata({ title: project.title, description: project.summary, path: `/portfolio/${project.slug}`, image: project.image });
}

export default async function PortfolioDetail({ params }: Props) {
  const { slug } = await params;
  const project = await getBySlug('projects', slug);
  if (!project) notFound();

  const story = [
    { title: 'The challenge', body: project.challenge },
    { title: 'What we did', body: project.solution },
    { title: 'Results', body: project.results }].filter((x) => x.body);
  const facts = [
    { label: 'Client', value: project.client },
    { label: 'Category', value: project.category },
    { label: 'Year', value: project.year },
    ...(project.duration ? [{ label: 'Timeline', value: project.duration }] : [])];

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Portfolio', to: '/portfolio' }, { label: project.client }]}
        eyebrow={`${project.category} · ${project.year}`}
        title={project.title}
        subtitle={project.summary} />

      <Section className="pt-16">
        {project.image &&
        <Reveal>
            <div className="gradient-border overflow-hidden rounded-3xl shadow-glow">
              <Image
              src={project.image.url}
              width={project.image.width}
              height={project.image.height}
              alt={project.image.alt || `${project.client} — ${project.title}`}
              sizes="(min-width: 1200px) 1152px, 100vw"
              priority
              className="h-auto w-full" />
            </div>
          </Reveal>
        }

        <div className={`mt-14 grid gap-6 sm:grid-cols-2 ${facts.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
          {facts.map((item) =>
          <div key={item.label} className="rounded-3xl border border-border bg-card p-6">
              <p className="text-xs uppercase tracking-wider text-muted">{item.label}</p>
              <p className="mt-1.5 font-display text-lg font-semibold text-ink">{item.value}</p>
            </div>
          )}
        </div>

        {project.metrics.length > 0 &&
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {project.metrics.map((m) =>
          <div key={m.label} className="rounded-3xl border border-border bg-surface p-8">
                <p className="font-display text-4xl font-semibold text-gradient">{m.value}</p>
                <p className="mt-1 text-sm text-muted">{m.label}</p>
              </div>
          )}
          </div>
        }

        <div className="mx-auto mt-16 max-w-3xl space-y-12">
          {story.map((s, i) =>
          <Reveal key={s.title} delay={i * 0.05}>
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink">{s.title}</h2>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-muted">{s.body}</p>
              </div>
            </Reveal>
          )}

          {project.stack.length > 0 &&
          <div>
              <SectionHeading align="left" title="Technology stack" />
              <div className="mt-6 flex flex-wrap gap-2">
                {project.stack.map((t) =>
              <span key={t} className="rounded-full border border-border bg-card px-4 py-2 text-sm text-muted">{t}</span>
              )}
              </div>
            </div>
          }

          {project.testimonialQuote &&
          <figure className="gradient-border rounded-3xl p-8">
              <QuoteIcon className="h-8 w-8 text-accent/40" />
              <blockquote className="mt-4 text-lg leading-relaxed text-ink">“{project.testimonialQuote}”</blockquote>
              {project.testimonialAuthor && <figcaption className="mt-5 text-sm text-muted">— {project.testimonialAuthor}</figcaption>}
            </figure>
          }
        </div>

        {project.gallery.length > 0 &&
        <div className="mt-16 grid gap-6 md:grid-cols-2">
            {project.gallery.filter((g) => g.image).map((g, i) =>
          <figure key={i} className="overflow-hidden rounded-3xl border border-border bg-card">
                <Image src={g.image!.url} alt={g.image!.alt || g.caption || project.title} width={g.image!.width} height={g.image!.height} sizes="(min-width: 768px) 50vw, 100vw" className="h-auto w-full" />
                {g.caption && <figcaption className="px-5 py-3 text-sm text-muted">{g.caption}</figcaption>}
              </figure>
          )}
          </div>
        }

        <div className="mt-14 flex flex-wrap justify-center gap-3">
          <Link href="/portfolio" className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-ink hover:border-accent/60">
            <ArrowLeftIcon className="h-4 w-4" /> Back to all work
          </Link>
          {project.liveUrl &&
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-bg hover:bg-slate-800">
              Visit live site <ArrowUpRightIcon className="h-4 w-4" />
            </a>
          }
        </div>
      </Section>

      <CTA />
    </>);
}
