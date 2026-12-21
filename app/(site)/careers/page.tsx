import React from 'react';
import { ArrowUpRightIcon, MapPinIcon } from 'lucide-react';
import { PageHero } from '@/components/shared/PageHero';
import { Section } from '@/components/shared/Section';
import { Reveal } from '@/components/shared/Reveal';
import { CTA } from '@/components/sections/CTA';
import { getPublished, getSettings } from '@/lib/data';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata() {
  const [s, jobs] = await Promise.all([getSettings(), getPublished('jobs')]);
  return pageMetadata({
    title: 'Careers',
    description: `Join ${s.siteName} — open positions and how to apply.`,
    path: '/careers',
    noIndex: jobs.length === 0 // thin content until there is an opening
  });
}

export default async function Careers() {
  const [jobs, s] = await Promise.all([getPublished('jobs'), getSettings()]);
  const applyHref = (title: string, url: string) =>
    url || `mailto:${s.email}?subject=${encodeURIComponent(`Application: ${title}`)}`;

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Careers' }]}
        eyebrow="Join us"
        title={<>Do the best work<br />of your career.</>}
        subtitle="We are a small team of people who care about craft. If that sounds like you, we would love to talk." />

      <Section className="pt-16">
        <div className="mx-auto max-w-3xl space-y-4">
          {jobs.length === 0 &&
          <p className="rounded-3xl border border-border bg-card p-8 text-center text-muted">
              No open roles right now. Send your CV to{' '}
              <a href={`mailto:${s.email}?subject=${encodeURIComponent('Open application')}`} className="font-medium text-accent hover:underline">{s.email}</a>{' '}
              and we will reach out when something fits.
            </p>
          }
          {jobs.map((job, i) =>
          <Reveal key={job.id} delay={i * 0.06}>
              <a
              href={applyHref(job.title, job.applyUrl)}
              {...job.applyUrl.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {}}
              className="group flex items-center justify-between gap-4 rounded-3xl border border-border bg-card p-6 transition-colors hover:border-accent/50">
                <div>
                  <h2 className="font-display text-lg font-semibold text-ink">{job.title}</h2>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                    {job.team && <span>{job.team}</span>}
                    <span className="inline-flex items-center gap-1"><MapPinIcon className="h-3.5 w-3.5" />{job.location}</span>
                    <span>{job.type}</span>
                  </p>
                  {job.description && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">{job.description}</p>}
                </div>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border text-muted transition-colors group-hover:border-accent/60 group-hover:text-ink" aria-hidden>
                  <ArrowUpRightIcon className="h-5 w-5" />
                </span>
              </a>
            </Reveal>
          )}
        </div>
      </Section>
      <CTA />
    </>);
}
