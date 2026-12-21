import React from 'react';
import Link from 'next/link';
import { Logo } from './Logo';
import { NewsletterForm } from '../forms/NewsletterForm';
import { SocialIcon } from '../shared/SocialIcon';
import { getPublished, getSettings } from '@/lib/data';

export async function Footer() {
  const [s, services, legal, posts, jobs] = await Promise.all([
    getSettings(),
    getPublished('services'),
    getPublished('legal'),
    getPublished('blog'),
    getPublished('jobs')
  ]);

  const columns = [
    {
      title: 'Company',
      links: [
        { label: 'About', to: '/about' },
        { label: 'Team', to: '/about#team' },
        { label: 'Process', to: '/about#process' },
        ...(jobs.length ? [{ label: 'Careers', to: '/careers' }] : []),
        { label: 'Contact', to: '/contact' }]
    },
    {
      title: 'Services',
      links: services.slice(0, 6).map((x) => ({ label: x.title, to: `/services/${x.slug}` }))
    },
    {
      title: 'Resources',
      links: [
        { label: 'Portfolio', to: '/portfolio' },
        ...(posts.length ? [{ label: 'Blog', to: '/blog' }] : []),
        { label: 'Pricing', to: '/pricing' },
        { label: 'FAQ', to: '/pricing#faq' },
        { label: 'Book a call', to: '/book' }]
    },
    {
      title: 'Legal',
      links: legal.map((d) => ({ label: d.title, to: `/legal/${d.slug}` }))
    }].filter((c) => c.links.length);

  return (
    <footer className="relative w-full overflow-hidden border-t border-slate-200 bg-slate-100/80 text-slate-600">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
      <div className="mx-auto w-full max-w-container px-6 py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo variant="light" image={s.logo} siteName={s.siteName} />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-500">{s.subline}</p>
            <address className="mt-6 flex flex-col gap-2 text-sm not-italic text-slate-500">
              {s.email && <a href={`mailto:${s.email}`} className="transition-colors [overflow-wrap:anywhere] hover:text-accent">{s.email}</a>}
              {s.phone && <a href={`tel:${s.phoneIntl || s.phone}`} className="transition-colors hover:text-accent">{s.phone}</a>}
              {s.address && <span>{s.address}</span>}
            </address>
            {s.socials.length > 0 &&
            <div className="mt-6 flex flex-wrap gap-2">
                {s.socials.map((x) =>
              <a
                key={x.url}
                href={x.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${s.siteName} on ${x.platform}`}
                className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition-all hover:border-accent hover:bg-blue-50 hover:text-accent">
                    <SocialIcon platform={x.platform} className="h-4 w-4" />
                  </a>
              )}
              </div>
            }
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            {columns.map((col) =>
            <div key={col.title}>
                <h3 className="text-sm font-semibold text-slate-900">{col.title}</h3>
                <ul className="mt-4 flex flex-col gap-3">
                  {col.links.map((link) =>
                <li key={link.to}>
                      <Link href={link.to} className="text-sm text-slate-500 transition-colors hover:text-accent">
                        {link.label}
                      </Link>
                    </li>
                )}
                </ul>
              </div>
            )}
          </nav>
        </div>

        <div className="mt-16 rounded-3xl border border-slate-200 bg-white p-8 shadow-md md:flex md:items-center md:justify-between">
          <div>
            <h3 className="font-display text-xl font-semibold text-slate-900">{s.newsletterTitle || 'Get product insight, monthly.'}</h3>
            <p className="mt-1 text-sm text-slate-500">{s.newsletterText || 'No noise. Just what we are learning building software.'}</p>
          </div>
          <NewsletterForm />
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-8 text-sm text-slate-400 md:flex-row">
          <p>© {new Date().getFullYear()} {s.siteName}. All rights reserved.</p>
          {s.industries.length > 0 &&
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {s.industries.slice(0, 5).join(' · ')}{s.industries.length > 5 && ' & more'}
            </p>
          }
        </div>
      </div>
    </footer>);

}
