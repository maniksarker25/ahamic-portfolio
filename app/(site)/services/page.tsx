import React from 'react';
import { PageHero } from '@/components/shared/PageHero';
import { ServicesGrid } from '@/components/sections/ServicesGrid';
import { Process } from '@/components/sections/Process';
import { Technologies } from '@/components/sections/Technologies';
import { FAQ } from '@/components/sections/FAQ';
import { CTA } from '@/components/sections/CTA';
import { getPublished } from '@/lib/data';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata() {
  const services = await getPublished('services');
  return pageMetadata({
    title: 'Services',
    description: `${services.slice(0, 6).map((s) => s.title).join(', ')} and more — one accountable team from first sketch to production.`.slice(0, 170),
    path: '/services'
  });
}

export default async function Services() {
  const services = await getPublished('services');
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Services' }]}
        eyebrow="Capabilities"
        title={<>Everything you need to<br />design, build, and scale.</>}
        subtitle={`${services.length} disciplines, one integrated team. Whatever stage you are at, we plug in exactly where you need us.`} />

      <ServicesGrid showAll />
      <Technologies />
      <Process />
      <FAQ />
      <CTA />
    </>);
}
