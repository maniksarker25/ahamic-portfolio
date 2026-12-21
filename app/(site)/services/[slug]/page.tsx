import React from 'react';
import Image from 'next/image';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CheckIcon } from 'lucide-react';
import { PageHero } from '@/components/shared/PageHero';
import { Section, SectionHeading } from '@/components/shared/Section';
import { Reveal } from '@/components/shared/Reveal';
import { Process } from '@/components/sections/Process';
import { FeaturedProjects } from '@/components/sections/FeaturedProjects';
import { FAQ } from '@/components/sections/FAQ';
import { CTA } from '@/components/sections/CTA';
import { getBySlug, getPublished, getSettings } from '@/lib/data';
import { ServiceIcon } from '@/lib/content/icons';
import { jsonLdHtml, pageMetadata, SITE_URL } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPublished('services')).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [service, s] = await Promise.all([getBySlug('services', slug), getSettings()]);
  if (!service) return {};
  return pageMetadata({
    title: service.seoTitle || `${service.title} Services`,
    description: service.seoDescription || `${service.blurb} ${service.title} by ${s.siteName}.`.slice(0, 170),
    path: `/services/${service.slug}`,
    image: service.image
  });
}

export default async function ServiceDetail({ params }: Props) {
  const { slug } = await params;
  const service = await getBySlug('services', slug);
  if (!service) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    serviceType: service.title,
    category: service.category,
    description: service.overview || service.blurb,
    url: `${SITE_URL}/services/${service.slug}`,
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: 'Worldwide',
    ...(service.image ? { image: service.image.url } : {})
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(jsonLd)} />
      <PageHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Services', to: '/services' }, { label: service.title }]}
        eyebrow={service.category}
        title={service.title}
        subtitle={service.blurb} />

      <Section>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <SectionHeading
              align="left"
              eyebrow="Overview"
              title={<>{service.title}<br />for teams that ship.</>}
              subtitle={service.overview || undefined} />

            {service.image &&
            <div className="mt-10 overflow-hidden rounded-3xl border border-border">
                <Image src={service.image.url} alt={service.image.alt || service.title} width={service.image.width} height={service.image.height} sizes="(min-width: 1024px) 680px, 100vw" className="h-auto w-full" />
              </div>
            }

            {service.features.length > 0 &&
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
                {service.features.map((f, i) =>
              <Reveal key={f.title} delay={i * 0.06}>
                    <div className="h-full rounded-3xl border border-border bg-card p-6">
                      <h3 className="font-display text-base font-semibold text-ink">{f.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
                    </div>
                  </Reveal>
              )}
              </div>
            }
          </div>

          {service.benefits.length > 0 &&
          <div className="lg:col-span-5">
              <div className="gradient-border sticky top-28 rounded-3xl p-8">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-accent/15 text-accent-soft">
                  <ServiceIcon name={service.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-6 font-display text-lg font-semibold text-ink">What you get</h3>
                <ul className="mt-4 space-y-3">
                  {service.benefits.map((b) =>
                <li key={b} className="flex gap-3 text-sm text-muted">
                      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft" />
                      {b}
                    </li>
                )}
                </ul>
              </div>
            </div>
          }
        </div>
      </Section>

      <Process />
      <FeaturedProjects />
      <FAQ />
      <CTA />
    </>);
}
