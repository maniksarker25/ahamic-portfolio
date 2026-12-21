import type { Metadata } from 'next';
import type { ImageValue } from './content/types';
import { getSettings } from './data';

/** Canonical origin of the public site. Set NEXT_PUBLIC_SITE_URL in each environment. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.ahamicsolutions.com').replace(/\/$/, '');

type PageMetaInput = {
  title: string;
  /** Use the title as-is, without the "| Site name" suffix (the home page). */
  absoluteTitle?: boolean;
  description: string;
  /** Path of the page, e.g. `/about`. Used for the canonical URL and og:url. */
  path: string;
  /** Exclude the page from search results (thank-you pages, empty listings…). */
  noIndex?: boolean;
  /** Share image for this page; falls back to the site-wide share image from Settings. */
  image?: ImageValue | null;
  type?: 'website' | 'article';
};

/**
 * Per-page metadata with a canonical URL and complete Open Graph / Twitter tags.
 *
 * Next.js merges metadata shallowly: a page's `openGraph` replaces the root layout's
 * whole `openGraph` object. So every page must carry the full set (site name, type,
 * image) itself, or shared links lose their preview image.
 */
export async function pageMetadata({ title, absoluteTitle, description, path, noIndex, image, type = 'website' }: PageMetaInput): Promise<Metadata> {
  const s = await getSettings();
  const img = image ?? s.ogImage ?? s.heroImage4 ?? null;
  const images = img ? [{ url: img.url, width: img.width, height: img.height, alt: img.alt || title }] : undefined;
  const fullTitle = absoluteTitle ? title : `${title} | ${s.siteName}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type, siteName: s.siteName, locale: 'en_US', title: fullTitle, description, url: path, ...(images ? { images } : {}) },
    twitter: { card: 'summary_large_image', title: fullTitle, description, ...(images ? { images: [images[0].url] } : {}) },
    ...(noIndex ? { robots: { index: false, follow: true } } : {})
  };
}

export type Crumb = { label: string; to?: string };

/** schema.org BreadcrumbList for a page's breadcrumb trail (the last crumb is the page itself). */
export function breadcrumbJsonLd(crumbs: Crumb[], currentPath?: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => {
      const to = c.to ?? (i === crumbs.length - 1 ? currentPath : undefined);
      return { '@type': 'ListItem', position: i + 1, name: c.label, ...(to ? { item: `${SITE_URL}${to === '/' ? '/' : to}` } : {}) };
    })
  };
}

/** Serialize JSON-LD for a <script> tag; escaping "<" stops admin-entered text from closing the tag. */
export function jsonLdHtml(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') };
}
