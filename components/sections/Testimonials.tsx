import React from 'react';
import Image from 'next/image';
import { QuoteIcon, StarIcon } from 'lucide-react';
import { Section, SectionHeading } from '../shared/Section';
import { Reveal } from '../shared/Reveal';
import { getPublished } from '@/lib/data';

export async function Testimonials() {
  const testimonials = await getPublished('testimonials');
  if (!testimonials.length) return null;
  return (
    <Section>
      <SectionHeading eyebrow="Client stories" title="What our clients say" />

      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {testimonials.map((t, i) =>
        <Reveal key={t.id} delay={i % 2 * 0.08}>
            <figure className="gradient-border flex h-full flex-col rounded-3xl p-8">
              <QuoteIcon className="h-8 w-8 text-accent/40" />
              {t.rating ?
            <div className="mt-4 flex gap-0.5 text-warning" aria-label={`${t.rating} out of 5 stars`}>
                  {Array.from({ length: t.rating }).map((_, s) =>
              <StarIcon key={s} className="h-4 w-4 fill-current" aria-hidden />
              )}
                </div> :
            null}
              <blockquote className="mt-4 flex-1 text-lg leading-relaxed text-ink">“{t.quote}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                {t.avatar ?
              <Image src={t.avatar.url} alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" /> :
              <span className="grid h-11 w-11 place-items-center rounded-full bg-accent/15 font-display text-sm font-semibold text-accent-soft" aria-hidden>
                    {t.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                  </span>
              }
                <div>
                  <p className="text-sm font-semibold text-ink">{t.name}</p>
                  <p className="text-xs text-muted">{[t.role, t.company].filter(Boolean).join(', ')}</p>
                </div>
              </figcaption>
            </figure>
          </Reveal>
        )}
      </div>
    </Section>);

}
