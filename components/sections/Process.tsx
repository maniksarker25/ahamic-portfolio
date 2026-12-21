import React from 'react';
import { Section, SectionHeading } from '../shared/Section';
import { Reveal } from '../shared/Reveal';
import { getSettings } from '@/lib/data';

export async function Process() {
  const { process } = await getSettings();
  if (!process.length) return null;
  return (
    <Section id="process" className="scroll-mt-24">
      <SectionHeading
        eyebrow="How we work"
        title="A process built for momentum"
        subtitle="Deliberate steps that keep quality high and surprises low — from first conversation to long-term care." />

      <div className="relative mt-16">
        <div className="absolute left-0 top-0 hidden h-px w-full bg-border md:block" aria-hidden />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {process.map((p, i) =>
          <Reveal key={`${p.title}-${i}`} delay={i % 3 * 0.08}>
              <div className="relative rounded-3xl border border-border bg-card p-7 transition-colors hover:border-accent/40">
                <span className="font-display text-5xl font-semibold text-border">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-4 font-display text-lg font-semibold text-ink">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.body}</p>
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </Section>);

}
