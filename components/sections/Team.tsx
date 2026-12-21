import React from 'react';
import Image from 'next/image';
import { Linkedin } from 'lucide-react';
import { Section, SectionHeading } from '../shared/Section';
import { Reveal } from '../shared/Reveal';
import { getPublished } from '@/lib/data';
import type { TeamMember } from '@/lib/content/types';

function MemberCard({ member }: { member: TeamMember }) {
  const alt = member.photo?.alt || `${member.name}, ${member.role}`;
  const isIllustration = member.photo?.url.endsWith('.svg');

  return (
    <figure className="group h-full overflow-hidden rounded-3xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-accent/50 hover:shadow-xl hover:shadow-slate-900/5">
      <div className="relative aspect-square overflow-hidden rounded-tr-[2.5rem] sm:rounded-tr-[3.5rem]" style={{ background: member.bg || '#e2e8f0' }}>
        {member.photo && (isIllustration ?
        <Image
          src={member.photo.url}
          alt={alt}
          width={280}
          height={280}
          unoptimized
          className="absolute bottom-0 left-1/2 h-[88%] w-auto -translate-x-1/2 transition-transform duration-500 ease-out group-hover:scale-105" /> :
        <Image
          src={member.photo.url}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
          className="object-cover object-[50%_25%] transition-transform duration-700 ease-out group-hover:scale-105" />)
        }
      </div>
      <figcaption className="flex items-start justify-between gap-2 px-4 py-4 sm:px-6 sm:py-5">
        <div>
          <h3 className="font-display text-base font-semibold text-ink sm:text-lg">{member.name}</h3>
          <p className="mt-1 text-xs text-muted sm:text-sm">{member.role}</p>
        </div>
        {member.linkedin &&
        <a href={member.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${member.name} on LinkedIn`} className="mt-1 text-muted hover:text-accent">
            <Linkedin className="h-4 w-4" />
          </a>
        }
      </figcaption>
    </figure>);

}

export async function Team() {
  const team = await getPublished('team');
  if (!team.length) return null;
  return (
    <Section id="team" className="scroll-mt-24 pt-0">
      <SectionHeading
        eyebrow="The team"
        title="The people doing the work"
        subtitle="No account managers between you and the people building your product." />

      <div className="mx-auto mt-14 grid max-w-5xl grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
        {team.map((m, i) =>
        <Reveal key={m.id} delay={i % 3 * 0.06} className="h-full">
            <MemberCard member={m} />
          </Reveal>
        )}
      </div>
    </Section>);

}
