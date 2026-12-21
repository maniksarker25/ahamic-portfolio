import React from 'react';
import type { Metadata } from 'next';
import { Hero } from '@/components/sections/Hero';
import { Logos } from '@/components/sections/Logos';
import { Stats } from '@/components/sections/Stats';
import { GlobalMap } from '@/components/sections/GlobalMap';
import { WhyChooseUs } from '@/components/sections/WhyChooseUs';
import { ServicesGrid } from '@/components/sections/ServicesGrid';
import { FeaturedProjects } from '@/components/sections/FeaturedProjects';
import { Technologies } from '@/components/sections/Technologies';
import { Industries } from '@/components/sections/Industries';
import { Process } from '@/components/sections/Process';
import { Testimonials } from '@/components/sections/Testimonials';
import { FAQ } from '@/components/sections/FAQ';
import { BlogPreview } from '@/components/sections/BlogPreview';
import { CTA } from '@/components/sections/CTA';
import { getPublished, getSettings } from '@/lib/data';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return pageMetadata({
    title: s.seoTitle || `${s.siteName} — ${s.tagline}`,
    absoluteTitle: true,
    description: s.seoDescription || s.subline,
    path: '/'
  });
}

export default async function Home() {
  const countries = await getPublished('countries');
  return (
    <>
      <Hero />
      <Logos />
      <Stats />
      {countries.length > 0 && <GlobalMap countries={countries} />}
      <WhyChooseUs />
      <ServicesGrid />
      <FeaturedProjects />
      <Technologies />
      <Industries />
      <Process />
      <Testimonials />
      <FAQ />
      <BlogPreview />
      <CTA />
    </>);
}
