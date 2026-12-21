import type { MetadataRoute } from 'next';
import { getPublished } from '@/lib/data';
import { SITE_URL } from '@/lib/seo';

type Entry = MetadataRoute.Sitemap[number];

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, projects, posts, legal, jobs, plans] = await Promise.all([
    getPublished('services'), getPublished('projects'), getPublished('blog'), getPublished('legal'), getPublished('jobs'), getPublished('pricing')
  ]);
  const page = (path: string, priority: number, changeFrequency: Entry['changeFrequency'] = 'monthly', lastModified?: string): Entry => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
    ...(lastModified ? { lastModified } : {})
  });

  return [
    page('/', 1.0, 'weekly'),
    page('/services', 0.9),
    page('/portfolio', 0.9),
    page('/about', 0.8),
    // Listings without published content are noindex, so they stay out of the sitemap too.
    ...(plans.length ? [page('/pricing', 0.8)] : []),
    page('/contact', 0.8),
    page('/book', 0.7),
    ...(posts.length ? [page('/blog', 0.6, 'weekly')] : []),
    ...(jobs.length ? [page('/careers', 0.5)] : []),
    ...services.map((s) => page(`/services/${s.slug}`, 0.8, 'monthly', s.updatedAt)),
    ...projects.map((p) => page(`/portfolio/${p.slug}`, 0.7, 'monthly', p.updatedAt)),
    ...posts.map((p) => page(`/blog/${p.slug}`, 0.6, 'yearly', p.updatedAt)),
    ...legal.map((d) => page(`/legal/${d.slug}`, 0.2, 'yearly', d.updatedAt))];
}
