import React from 'react';
import { MailIcon, PhoneIcon, MapPinIcon } from 'lucide-react';
import { PageHero } from '@/components/shared/PageHero';
import { Section } from '@/components/shared/Section';
import { Reveal } from '@/components/shared/Reveal';
import { ContactForm } from '@/components/forms/ContactForm';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { getSettings } from '@/lib/data';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMetadata({
    title: 'Contact',
    description: `Tell us about your project. ${s.siteName} replies within one business day with clear next steps.`,
    path: '/contact'
  });
}

/** Only Google Maps embeds are rendered as an iframe. */
const isMapEmbed = (url: string) => url.startsWith('https://www.google.com/maps/embed');

export default async function Contact() {
  const s = await getSettings();
  const cards = [
    s.email && { icon: <MailIcon className="h-5 w-5" />, label: 'Email', value: s.email, href: `mailto:${s.email}` },
    s.phone && { icon: <PhoneIcon className="h-5 w-5" />, label: 'Phone', value: s.phone, href: `tel:${s.phoneIntl || s.phone}` },
    s.address && { icon: <MapPinIcon className="h-5 w-5" />, label: 'Office', value: s.address },
    ...s.socials.map((x) => ({
      icon: <SocialIcon platform={x.platform} className="h-5 w-5" />,
      label: x.platform,
      value: x.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''),
      href: x.url
    }))].filter(Boolean) as { icon: React.ReactNode; label: string; value: string; href?: string }[];

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }]}
        eyebrow="Let's talk"
        title={<>Tell us what you’re<br />trying to build.</>}
        subtitle="Share a few details and we will get back within one business day with clear next steps." />

      <Section className="pt-16">
        {/* grid-cols-1 = minmax(0,1fr): without it the implicit column grows to fit the longest word (an email) and overflows on phones */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <div className="space-y-4">
              {cards.map((c) => {
                const inner =
                <div className="flex items-center gap-4 rounded-3xl border border-border bg-card p-6 transition-colors hover:border-accent/50">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent-soft">{c.icon}</span>
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-wider text-muted">{c.label}</p>
                      <p className="mt-0.5 font-medium text-ink [overflow-wrap:anywhere]">{c.value}</p>
                    </div>
                  </div>;
                return c.href ?
                <a key={c.label + c.value} href={c.href} className="block" {...c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {}}>
                    {inner}
                  </a> :
                <div key={c.label + c.value}>{inner}</div>;
              })}
            </div>

            {isMapEmbed(s.mapEmbedUrl) &&
            <div className="mt-4 overflow-hidden rounded-3xl border border-border">
                <iframe
                title={`${s.siteName} office location`}
                src={s.mapEmbedUrl}
                className="aspect-[16/10] w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade" />
              </div>
            }
          </div>

          <div className="min-w-0 lg:col-span-7">
            <Reveal>
              <ContactForm budgets={s.budgetOptions} />
            </Reveal>
          </div>
        </div>
      </Section>
    </>);
}
