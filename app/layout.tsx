import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { getSettings } from '@/lib/data';

// Self-hosted at build time: no render-blocking request to Google, no layout shift.
const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-display', display: 'swap' });

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.ahamicsolutions.com').replace(/\/$/, '');

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const title = s.seoTitle || `${s.siteName} — ${s.tagline}`;
  const description = s.seoDescription || s.subline;
  const og = s.ogImage ?? s.heroImage4;

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${s.siteName}` },
    description,
    applicationName: s.siteName,
    openGraph: {
      type: 'website',
      siteName: s.siteName,
      locale: 'en_US',
      title,
      description,
      images: og ? [{ url: og.url, width: og.width, height: og.height, alt: og.alt || s.siteName }] : undefined
    },
    twitter: { card: 'summary_large_image', title, description, images: og ? [og.url] : undefined }
  };
}

export const viewport: Viewport = {
  themeColor: '#f8fafc'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="relative min-h-screen w-full bg-bg font-sans text-ink">{children}</body>
    </html>
  );
}
