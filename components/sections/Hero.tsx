import React from 'react';
import { ArrowRightIcon, FileTextIcon } from 'lucide-react';
import { MagneticButton } from '../shared/MagneticButton';
import { Aurora } from '../shared/Aurora';
import { TeamGridShowcase } from './TeamGridShowcase';
import { getSettings } from '@/lib/data';

/** Inline style for a staggered CSS entrance (see .animate-fade-up in globals.css). */
const delay = (s: number) => ({ animationDelay: `${s}s` }) as React.CSSProperties;

export async function Hero() {
  const s = await getSettings();
  const words = [
    ...s.heroTitle.split(/\s+/).filter(Boolean).map((w) => ({ w, highlight: false })),
    ...s.heroHighlight.split(/\s+/).filter(Boolean).map((w) => ({ w, highlight: true }))];
  const secondaryIsFile = /\.pdf($|\?)/i.test(s.heroSecondaryUrl);

  return (
    <section className="relative flex w-full flex-col items-center justify-start bg-[#e8f5fd] pt-28 lg:pt-32">
      <div className="absolute inset-0 bg-grid bg-grid-fade" aria-hidden />
      <Aurora />

      <div className="relative z-10 mx-auto mb-8 flex w-full max-w-container flex-col items-center px-4 text-center sm:px-6 lg:mb-0">
        {s.heroBadge &&
        <div
          className="animate-fade-up mb-5 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-4 py-1.5 font-display text-xs font-medium uppercase tracking-wider text-blue-700 shadow-sm backdrop-blur"
          style={{ ['--fade-y' as string]: '12px' }}>
            {s.heroBadge}
          </div>
        }

        <h1 className="max-w-4xl font-display text-5xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl md:text-7xl lg:text-[5.25rem]">
          {words.map(({ w, highlight }, i) =>
          <span
            key={`${w}-${i}`}
            className={`animate-fade-up inline-block ${highlight ? 'text-gradient' : ''}`}
            style={delay(0.1 + i * 0.08)}>
              {w}
              {i < words.length - 1 && '\u00a0'}
            </span>
          )}
        </h1>

        {(s.heroSubtitle || s.subline) &&
        <p className="animate-fade-up mt-5 max-w-xl text-balance text-base text-muted md:text-lg" style={delay(0.45)}>
            {s.heroSubtitle || s.subline}
          </p>
        }

        <div className="animate-fade-up mt-7 flex flex-col items-center gap-3 sm:flex-row" style={delay(0.55)}>
          <MagneticButton to="/book" variant="primary">
            {s.heroPrimaryLabel || 'Book a free call'} <ArrowRightIcon className="h-4 w-4" />
          </MagneticButton>
          {s.heroSecondaryLabel && s.heroSecondaryUrl &&
          <MagneticButton
            {...s.heroSecondaryUrl.startsWith('/') && !secondaryIsFile ? { to: s.heroSecondaryUrl } : { href: s.heroSecondaryUrl }}
            variant="ghost">
              {secondaryIsFile && <FileTextIcon className="h-4 w-4" />} {s.heroSecondaryLabel}
            </MagneticButton>
          }
        </div>
      </div>

      <div className="relative z-0 w-full lg:-mt-[3.5vw]">
        <TeamGridShowcase
          images={[s.heroImage1, s.heroImage2, s.heroImage3, s.heroImage4]}
          stats={s.stats} />
      </div>
    </section>);

}
