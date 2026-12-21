import React from 'react';
import { PageHero } from '@/components/shared/PageHero';
import { TeamGridShowcase } from '@/components/sections/TeamGridShowcase';
import { Stats } from '@/components/sections/Stats';
import { Process } from '@/components/sections/Process';
import { Section, SectionHeading } from '@/components/shared/Section';
import { Reveal } from '@/components/shared/Reveal';
import { CTA } from '@/components/sections/CTA';
import { Team } from '@/components/sections/Team';
import { pageMetadata } from '@/lib/seo';
import { getSettings } from '@/lib/data';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMetadata({
    title: 'About Us',
    description: `Meet ${s.siteName} — ${s.subline}`.slice(0, 170),
    path: '/about'
  });
}

export default async function About() {
  const s = await getSettings();
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'About' }]}
        eyebrow="Our story"
        title={s.aboutTitle || `About ${s.siteName}`}
        subtitle={s.aboutStory || s.subline} />

      <div className="bg-[#e8f5fd] pt-12">
        <TeamGridShowcase images={[s.heroImage1, s.heroImage2, s.heroImage3, s.heroImage4]} stats={s.stats} />
      </div>

      <Stats />

      {s.values.length > 0 &&
      <Section>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHeading align="left" eyebrow="What we believe" title="Principles we work by" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {s.values.map((v, i) =>
            <Reveal key={v.title} delay={i * 0.06}>
                  <div className="gradient-border h-full rounded-3xl p-7">
                    <h3 className="font-display text-lg font-semibold text-ink">{v.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{v.body}</p>
                  </div>
                </Reveal>
            )}
            </div>
          </div>
        </Section>
      }

      <Team />
      <Process />
      <CTA />
    </>);
}
