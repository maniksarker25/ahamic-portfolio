import React from 'react';
import { PageHero } from '@/components/shared/PageHero';
import { Section } from '@/components/shared/Section';
import { CTA } from '@/components/sections/CTA';
import { PortfolioFilter } from '@/components/sections/PortfolioFilter';
import { getPublished, getSettings } from '@/lib/data';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMetadata({
    title: 'Portfolio',
    description: `Selected web, mobile, SaaS and custom software projects by ${s.siteName}.`,
    path: '/portfolio'
  });
}

export default async function Portfolio() {
  const projects = await getPublished('projects');
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Portfolio' }]}
        eyebrow="Selected work"
        title={<>Work we are proud<br />to put our name on.</>}
        subtitle="Products we have designed and engineered for our clients." />

      <Section>
        <PortfolioFilter projects={projects} />
      </Section>

      <CTA />
    </>);
}
