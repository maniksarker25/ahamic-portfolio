import type { Metadata } from 'next';
import type { ImageValue } from './content/types';

/** Canonical origin of the public site. Set NEXT_PUBLIC_SITE_URL in each environment. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.ahamicsolutions.com').replace(/\/$/, '');

type PageMetaInput = {
  title: string;
  description: string;
  /** Path of the page, e.g. `/about`. Used for the canonical URL and og:url. */
  path: string;
  /** Exclude the page from search results (thank-you pages etc.). */
  noIndex?: boolean;
  image?: ImageValue | null;
};

/** Per-page metadata with a canonical URL and matching Open Graph / Twitter tags. */
export function pageMetadata({ title, description, path, noIndex, image }: PageMetaInput): Metadata {
  const images = image ? [{ url: image.url, width: image.width, height: image.height, alt: image.alt || title }] : undefined;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, ...(images ? { images } : {}) },
    twitter: { title, description, ...(images ? { images: [images[0].url] } : {}) },
    ...(noIndex ? { robots: { index: false, follow: true } } : {})
  };
}
