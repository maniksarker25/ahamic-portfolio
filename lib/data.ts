import 'server-only';
import { cache } from 'react';
import { getDb, SYSTEM, SETTINGS_ID } from './server/mongo';
import { serialize } from './server/serialize';
import { withDefaults } from './content/defaults';
import { getCollection, SETTINGS_FIELDS, type CollectionKey } from './content/registry';
import type { CollectionTypes, Project, Settings } from './content/types';

/**
 * Read-only data access for the public website.
 *
 * Pages that use these are rendered statically and kept in Next's cache; when an
 * admin saves anything, the dashboard calls revalidatePath('/', 'layout') so the
 * next visitor gets a freshly rendered page. React's cache() de-duplicates calls
 * within one render (e.g. generateMetadata + the page both reading a service).
 */

export const getSettings = cache(async (): Promise<Settings> => {
  const db = await getDb();
  const doc = await db.collection(SYSTEM.settings).findOne({ _id: SETTINGS_ID as never });
  const settings = withDefaults<Settings>(SETTINGS_FIELDS, doc ? serialize<Record<string, unknown>>(doc) : {});
  settings.siteName ||= 'Ahamic Solutions';
  return settings;
});

/** Published documents of a collection, in admin-defined order. */
export const getPublished = cache(async <K extends CollectionKey>(key: K): Promise<CollectionTypes[K][]> => {
  const config = getCollection(key)!;
  const db = await getDb();
  const docs = await db.collection(key)
    .find({ published: true })
    .sort({ order: 1, createdAt: 1 })
    .limit(500)
    .toArray();
  return docs.map((d) => withDefaults<CollectionTypes[K]>(config.fields, serialize(d)));
});

export const getBySlug = cache(async <K extends 'services' | 'projects' | 'blog' | 'legal'>(key: K, slug: string): Promise<CollectionTypes[K] | null> => {
  if (!/^[a-z0-9-]{1,100}$/.test(slug)) return null;
  const config = getCollection(key)!;
  const db = await getDb();
  const doc = await db.collection(key).findOne({ slug, published: true });
  return doc ? withDefaults<CollectionTypes[K]>(config.fields, serialize(doc)) : null;
});

export async function getFeaturedProjects(): Promise<Project[]> {
  const projects = await getPublished('projects');
  const featured = projects.filter((p) => p.featured);
  return (featured.length ? featured : projects).slice(0, 4);
}

export async function getPublishedBlog() {
  const posts = await getPublished('blog');
  return [...posts].sort((a, b) => b.date.localeCompare(a.date));
}

export function formatDate(iso: string) {
  if (!iso) return '';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));
}
