import React from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Cursor } from '@/components/shared/Cursor';
import { MotionProvider } from '@/components/layout/MotionProvider';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';
import { getSettings } from '@/lib/data';
import { SITE_URL } from '@/lib/seo';

/** Layout for the public website (the admin dashboard has its own). */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: s.siteName,
      url: `${SITE_URL}/`,
      logo: s.logo?.url ?? `${SITE_URL}/icon.svg`,
      description: s.subline,
      ...(s.address ? { address: { '@type': 'PostalAddress', streetAddress: s.address, addressCountry: 'BD' } } : {}),
      contactPoint: {
        '@type': 'ContactPoint',
        ...(s.phoneIntl ? { telephone: s.phoneIntl } : {}),
        contactType: 'customer service',
        email: s.email
      },
      sameAs: s.socials.map((x) => x.url)
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: s.siteName,
      description: s.subline,
      publisher: { '@id': `${SITE_URL}/#organization` }
    }
  ];

  return (
    <MotionProvider>
      <script
        type="application/ld+json"
        // JSON.stringify output is safe in a <script> once "<" is escaped (admin-entered text can't close the tag).
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Cursor />
      <Navbar logo={s.logo} siteName={s.siteName} />
      <main className="relative z-10">{children}</main>
      <Footer />
      {s.whatsapp && <WhatsAppButton number={s.whatsapp} />}
    </MotionProvider>
  );
}
