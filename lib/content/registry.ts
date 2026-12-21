/**
 * Content registry — the single source of truth for every editable collection.
 *
 * Each collection's fields drive three things at once:
 *  - the admin form (components/admin/DocumentForm.tsx),
 *  - server-side validation (lib/server/validation.ts builds a Zod schema from them),
 *  - what gets written to MongoDB (anything not declared here is stripped).
 *
 * To add a field: add it here, then render it on the public page. Nothing else.
 * This file is imported by client components, so keep it plain data (no server imports).
 */

export type SubFieldType = 'text' | 'textarea' | 'url' | 'number' | 'boolean' | 'select' | 'tags' | 'image';

export type SubField = {
  name: string;
  label: string;
  type: SubFieldType;
  required?: boolean;
  placeholder?: string;
  options?: readonly string[];
  max?: number;
};

type BaseField = {
  name: string;
  label: string;
  required?: boolean;
  help?: string;
  placeholder?: string;
  /** Section heading the field is shown under in the form. */
  group?: string;
  /** Render at half width on large screens. */
  half?: boolean;
};

export type Field = BaseField & (
  | { type: 'text' | 'textarea' | 'markdown' | 'url' | 'email' | 'tel'; max?: number }
  | { type: 'slug'; from: string }
  | { type: 'number'; min?: number; max?: number; integer?: boolean }
  | { type: 'boolean' }
  | { type: 'select'; options: readonly string[] }
  | { type: 'icon' }
  | { type: 'color' }
  | { type: 'date' }
  | { type: 'image' }
  | { type: 'stringList'; max?: number }
  | { type: 'objectList'; fields: SubField[]; itemLabel: string; max?: number }
);

export type FieldType = Field['type'];

export type CollectionConfig = {
  key: string;
  label: string;
  singular: string;
  description: string;
  fields: Field[];
  /** Field shown as the row title in the admin list. */
  titleField: string;
  /** Extra fields shown as columns in the admin list. */
  columns: string[];
  /** Unique, URL-safe field (public detail pages). */
  slugField?: string;
  /** Public path of a document, for "View on site" links. */
  publicPath?: (doc: Record<string, unknown>) => string;
};

/* ── Shared option lists ─────────────────────────────────────────────────── */

export const SERVICE_CATEGORIES = ['Design', 'Engineering', 'Growth'] as const;
export const REGIONS = ['North America', 'South America', 'Europe', 'Middle East', 'Africa', 'Asia', 'Oceania'] as const;
export const SOCIAL_PLATFORMS = ['Facebook', 'LinkedIn', 'Instagram', 'X', 'YouTube', 'GitHub', 'Dribbble', 'Behance', 'WhatsApp'] as const;
export const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship'] as const;
export const LEAD_STATUSES = ['new', 'contacted', 'won', 'lost', 'spam'] as const;
export const LEAD_TYPES = ['contact', 'booking', 'newsletter'] as const;

/* ── Collections ─────────────────────────────────────────────────────────── */

export const COLLECTIONS = [
  {
    key: 'services',
    label: 'Services',
    singular: 'Service',
    description: 'What you offer. Each service gets its own page at /services/<slug>.',
    titleField: 'title',
    columns: ['category'],
    slugField: 'slug',
    publicPath: (d) => `/services/${d.slug}`,
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 80, half: true },
      { name: 'slug', label: 'URL slug', type: 'slug', from: 'title', required: true, half: true },
      { name: 'category', label: 'Category', type: 'select', options: SERVICE_CATEGORIES, required: true, half: true },
      { name: 'icon', label: 'Icon', type: 'icon', required: true, half: true },
      { name: 'blurb', label: 'Short description', type: 'textarea', required: true, max: 200, help: 'One sentence, shown on cards.' },
      { name: 'overview', label: 'Overview', type: 'textarea', max: 1200, help: 'Intro paragraph on the service page.' },
      { name: 'image', label: 'Cover image', type: 'image' },
      {
        name: 'features', label: 'What is included', type: 'objectList', itemLabel: 'Item', max: 12,
        fields: [
          { name: 'title', label: 'Title', type: 'text', required: true, max: 80 },
          { name: 'body', label: 'Description', type: 'textarea', required: true, max: 400 }]
      },
      { name: 'benefits', label: 'Benefits ("What you get")', type: 'stringList', max: 12 },
      { name: 'seoTitle', label: 'SEO title', type: 'text', max: 70, group: 'SEO', help: 'Defaults to "<Title> Services".' },
      { name: 'seoDescription', label: 'SEO description', type: 'textarea', max: 170, group: 'SEO' }]
  },
  {
    key: 'projects',
    label: 'Projects',
    singular: 'Project',
    description: 'Portfolio case studies. Featured projects appear on the home page.',
    titleField: 'title',
    columns: ['client', 'category', 'year', 'featured'],
    slugField: 'slug',
    publicPath: (d) => `/portfolio/${d.slug}`,
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 120 },
      { name: 'slug', label: 'URL slug', type: 'slug', from: 'title', required: true, half: true },
      { name: 'client', label: 'Client', type: 'text', required: true, max: 80, half: true },
      { name: 'category', label: 'Category', type: 'text', required: true, max: 60, half: true, help: 'Used for the portfolio filter, e.g. "Web Development".' },
      { name: 'year', label: 'Year', type: 'text', required: true, max: 4, half: true, placeholder: '2025' },
      { name: 'featured', label: 'Feature on home page', type: 'boolean' },
      { name: 'summary', label: 'Summary', type: 'textarea', required: true, max: 400 },
      { name: 'image', label: 'Cover image', type: 'image', required: true },
      { name: 'liveUrl', label: 'Live URL', type: 'url', half: true },
      { name: 'duration', label: 'Timeline', type: 'text', max: 40, half: true, placeholder: '16 weeks' },
      {
        name: 'metrics', label: 'Key results', type: 'objectList', itemLabel: 'Metric', max: 6,
        fields: [
          { name: 'value', label: 'Value', type: 'text', required: true, max: 20, placeholder: '+12%' },
          { name: 'label', label: 'Label', type: 'text', required: true, max: 60, placeholder: 'Conversion rate' }]
      },
      { name: 'challenge', label: 'The challenge', type: 'textarea', max: 2000, group: 'Case study' },
      { name: 'solution', label: 'What we did', type: 'textarea', max: 3000, group: 'Case study' },
      { name: 'results', label: 'Results', type: 'textarea', max: 2000, group: 'Case study' },
      { name: 'stack', label: 'Technology stack', type: 'stringList', max: 20, group: 'Case study' },
      { name: 'gallery', label: 'Gallery', type: 'objectList', itemLabel: 'Image', max: 12, group: 'Case study',
        fields: [
          { name: 'image', label: 'Image', type: 'image', required: true },
          { name: 'caption', label: 'Caption', type: 'text', max: 160 }] },
      { name: 'testimonialQuote', label: 'Client quote', type: 'textarea', max: 600, group: 'Testimonial' },
      { name: 'testimonialAuthor', label: 'Quote author', type: 'text', max: 120, group: 'Testimonial', placeholder: 'Jane Doe, CTO at Acme' }]
  },
  {
    key: 'team',
    label: 'Team',
    singular: 'Team member',
    description: 'People shown on the About page.',
    titleField: 'name',
    columns: ['role'],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, max: 80, half: true },
      { name: 'role', label: 'Role', type: 'text', required: true, max: 80, half: true },
      { name: 'photo', label: 'Photo', type: 'image', help: 'Square headshot works best (e.g. 800×800).' },
      { name: 'bg', label: 'Card background', type: 'color', half: true },
      { name: 'linkedin', label: 'LinkedIn URL', type: 'url', half: true },
      { name: 'bio', label: 'Short bio', type: 'textarea', max: 400 }]
  },
  {
    key: 'pricing',
    label: 'Pricing',
    singular: 'Plan',
    description: 'Plans on the Pricing page.',
    titleField: 'name',
    columns: ['price', 'featured'],
    fields: [
      { name: 'name', label: 'Plan name', type: 'text', required: true, max: 40, half: true },
      { name: 'price', label: 'Price', type: 'text', required: true, max: 20, half: true, placeholder: '$2,500 or Custom' },
      { name: 'period', label: 'Period', type: 'text', max: 30, half: true, placeholder: '/ project' },
      { name: 'ctaLabel', label: 'Button label', type: 'text', max: 30, half: true, placeholder: 'Get started' },
      { name: 'featured', label: 'Highlight as "Most popular"', type: 'boolean' },
      { name: 'desc', label: 'Description', type: 'textarea', required: true, max: 300 },
      { name: 'features', label: 'Features', type: 'stringList', max: 15 }]
  },
  {
    key: 'testimonials',
    label: 'Testimonials',
    singular: 'Testimonial',
    description: 'Client quotes on the home page. Only publish real ones.',
    titleField: 'name',
    columns: ['company', 'rating'],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, max: 80, half: true },
      { name: 'role', label: 'Role', type: 'text', max: 80, half: true },
      { name: 'company', label: 'Company', type: 'text', max: 80, half: true },
      { name: 'rating', label: 'Rating (1–5)', type: 'number', min: 1, max: 5, integer: true, half: true },
      { name: 'quote', label: 'Quote', type: 'textarea', required: true, max: 800 },
      { name: 'avatar', label: 'Photo', type: 'image' }]
  },
  {
    key: 'faqs',
    label: 'FAQs',
    singular: 'FAQ',
    description: 'Questions on the home, services and pricing pages.',
    titleField: 'question',
    columns: [],
    fields: [
      { name: 'question', label: 'Question', type: 'text', required: true, max: 200 },
      { name: 'answer', label: 'Answer', type: 'textarea', required: true, max: 1500 }]
  },
  {
    key: 'blog',
    label: 'Blog',
    singular: 'Post',
    description: 'Articles at /blog/<slug>. Content uses Markdown.',
    titleField: 'title',
    columns: ['category', 'date'],
    slugField: 'slug',
    publicPath: (d) => `/blog/${d.slug}`,
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 140 },
      { name: 'slug', label: 'URL slug', type: 'slug', from: 'title', required: true, half: true },
      { name: 'category', label: 'Category', type: 'text', required: true, max: 40, half: true },
      { name: 'date', label: 'Publish date', type: 'date', required: true, half: true },
      { name: 'author', label: 'Author', type: 'text', max: 80, half: true },
      { name: 'excerpt', label: 'Excerpt', type: 'textarea', required: true, max: 300 },
      { name: 'cover', label: 'Cover image', type: 'image' },
      { name: 'content', label: 'Content', type: 'markdown', required: true, max: 100000 }]
  },
  {
    key: 'jobs',
    label: 'Careers',
    singular: 'Job',
    description: 'Open positions on the Careers page.',
    titleField: 'title',
    columns: ['team', 'location', 'type'],
    fields: [
      { name: 'title', label: 'Job title', type: 'text', required: true, max: 100 },
      { name: 'team', label: 'Team', type: 'text', max: 40, half: true },
      { name: 'location', label: 'Location', type: 'text', required: true, max: 60, half: true, placeholder: 'Dhaka / Remote' },
      { name: 'type', label: 'Type', type: 'select', options: JOB_TYPES, required: true, half: true },
      { name: 'applyUrl', label: 'Apply link', type: 'url', half: true, help: 'Leave empty to apply by email.' },
      { name: 'description', label: 'Description', type: 'textarea', max: 1500 }]
  },
  {
    key: 'clients',
    label: 'Clients',
    singular: 'Client',
    description: 'The "Trusted by" logo strip. Leave empty to hide the strip.',
    titleField: 'name',
    columns: ['url'],
    fields: [
      { name: 'name', label: 'Company name', type: 'text', required: true, max: 80, half: true },
      { name: 'url', label: 'Website', type: 'url', half: true },
      { name: 'logo', label: 'Logo', type: 'image', help: 'Transparent PNG or WebP. Without a logo the name is shown.' }]
  },
  {
    key: 'countries',
    label: 'Global map',
    singular: 'Country',
    description: 'Countries highlighted on the home page map.',
    titleField: 'name',
    columns: ['code', 'clients', 'region'],
    fields: [
      { name: 'name', label: 'Country', type: 'text', required: true, max: 60, half: true },
      { name: 'code', label: 'ISO code', type: 'text', required: true, max: 2, half: true, help: 'Two-letter code, e.g. us, gb, ae.' },
      { name: 'flag', label: 'Flag emoji', type: 'text', max: 8, half: true },
      { name: 'region', label: 'Region', type: 'select', options: REGIONS, required: true, half: true },
      { name: 'clients', label: 'Number of clients', type: 'number', min: 0, max: 10000, integer: true, half: true },
      { name: 'text', label: 'Short note', type: 'text', max: 140 },
      { name: 'x', label: 'Map X (optional)', type: 'number', min: 0, max: 1000, half: true, group: 'Marker position', help: 'Only if the automatic marker position looks off.' },
      { name: 'y', label: 'Map Y (optional)', type: 'number', min: 0, max: 1000, half: true, group: 'Marker position' }]
  },
  {
    key: 'legal',
    label: 'Legal pages',
    singular: 'Legal page',
    description: 'Privacy, terms, cookies — at /legal/<slug>. Content uses Markdown.',
    titleField: 'title',
    columns: ['slug'],
    slugField: 'slug',
    publicPath: (d) => `/legal/${d.slug}`,
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 80, half: true },
      { name: 'slug', label: 'URL slug', type: 'slug', from: 'title', required: true, half: true },
      { name: 'intro', label: 'Intro', type: 'textarea', max: 300 },
      { name: 'content', label: 'Content', type: 'markdown', required: true, max: 100000 }]
  }
] as const satisfies readonly CollectionConfig[];

export type CollectionKey = (typeof COLLECTIONS)[number]['key'];

export const COLLECTION_KEYS = COLLECTIONS.map((c) => c.key) as CollectionKey[];

export function getCollection(key: string): CollectionConfig | undefined {
  return (COLLECTIONS as readonly CollectionConfig[]).find((c) => c.key === key);
}

export function isCollectionKey(key: string): key is CollectionKey {
  return COLLECTION_KEYS.includes(key as CollectionKey);
}

/* ── Site settings (a single document) ───────────────────────────────────── */

export const SETTINGS_FIELDS: Field[] = [
  // General
  { name: 'siteName', label: 'Company name', type: 'text', required: true, max: 60, group: 'General', half: true },
  { name: 'tagline', label: 'Tagline', type: 'text', required: true, max: 100, group: 'General', half: true },
  { name: 'subline', label: 'Company description', type: 'textarea', required: true, max: 300, group: 'General', help: 'Used in the footer, hero and search results.' },
  { name: 'logo', label: 'Logo (optional)', type: 'image', group: 'General', help: 'Leave empty to use the built-in logo.' },

  // Contact
  { name: 'email', label: 'Email', type: 'email', required: true, group: 'Contact', half: true },
  { name: 'phone', label: 'Phone (as shown)', type: 'text', max: 30, group: 'Contact', half: true, placeholder: '+880 1575-890667' },
  { name: 'phoneIntl', label: 'Phone (international, digits)', type: 'tel', max: 20, group: 'Contact', half: true, placeholder: '+8801575890667' },
  { name: 'whatsapp', label: 'WhatsApp number', type: 'tel', max: 20, group: 'Contact', half: true, help: 'International format. Shows a WhatsApp button when set.' },
  { name: 'address', label: 'Address', type: 'text', max: 200, group: 'Contact' },
  { name: 'mapEmbedUrl', label: 'Google Maps embed URL', type: 'url', group: 'Contact', help: 'Google Maps → Share → Embed a map → copy the src="…" link.' },
  {
    name: 'socials', label: 'Social links', type: 'objectList', itemLabel: 'Link', max: 10, group: 'Contact',
    fields: [
      { name: 'platform', label: 'Platform', type: 'select', options: SOCIAL_PLATFORMS, required: true },
      { name: 'url', label: 'URL', type: 'url', required: true }]
  },

  // Hero
  { name: 'heroBadge', label: 'Badge', type: 'text', max: 80, group: 'Home hero' },
  { name: 'heroTitle', label: 'Title', type: 'text', required: true, max: 80, group: 'Home hero', half: true },
  { name: 'heroHighlight', label: 'Highlighted words', type: 'text', max: 60, group: 'Home hero', half: true, help: 'Shown after the title in the gradient colour.' },
  { name: 'heroSubtitle', label: 'Subtitle', type: 'textarea', max: 300, group: 'Home hero' },
  { name: 'heroPrimaryLabel', label: 'Primary button', type: 'text', max: 30, group: 'Home hero', half: true },
  { name: 'heroSecondaryLabel', label: 'Secondary button', type: 'text', max: 30, group: 'Home hero', half: true },
  { name: 'heroSecondaryUrl', label: 'Secondary button link', type: 'url', group: 'Home hero', help: 'E.g. a PDF company deck, or /portfolio.' },
  { name: 'heroImage1', label: 'Mosaic photo 1 (portrait)', type: 'image', group: 'Home hero' },
  { name: 'heroImage2', label: 'Mosaic photo 2 (portrait)', type: 'image', group: 'Home hero' },
  { name: 'heroImage3', label: 'Mosaic photo 3 (portrait)', type: 'image', group: 'Home hero' },
  { name: 'heroImage4', label: 'Mosaic photo 4 (landscape)', type: 'image', group: 'Home hero' },

  // Home sections
  {
    name: 'stats', label: 'Stats', type: 'objectList', itemLabel: 'Stat', max: 4, group: 'Home sections',
    fields: [
      { name: 'value', label: 'Number', type: 'number', required: true },
      { name: 'suffix', label: 'Suffix', type: 'text', max: 4, placeholder: '+' },
      { name: 'label', label: 'Label', type: 'text', required: true, max: 40 }]
  },
  {
    name: 'why', label: 'Why choose us', type: 'objectList', itemLabel: 'Reason', max: 8, group: 'Home sections',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 60 },
      { name: 'body', label: 'Text', type: 'textarea', required: true, max: 300 }]
  },
  {
    name: 'process', label: 'Process steps', type: 'objectList', itemLabel: 'Step', max: 12, group: 'Home sections',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 40 },
      { name: 'body', label: 'Text', type: 'textarea', required: true, max: 300 }]
  },
  { name: 'industries', label: 'Industries', type: 'stringList', max: 40, group: 'Home sections' },
  {
    name: 'technologies', label: 'Technologies', type: 'objectList', itemLabel: 'Group', max: 12, group: 'Home sections',
    fields: [
      { name: 'group', label: 'Group', type: 'text', required: true, max: 30 },
      { name: 'items', label: 'Tools (comma separated)', type: 'tags', required: true }]
  },

  // About
  { name: 'aboutTitle', label: 'Title', type: 'text', max: 100, group: 'About page' },
  { name: 'aboutStory', label: 'Story', type: 'textarea', max: 1500, group: 'About page' },
  {
    name: 'values', label: 'Values', type: 'objectList', itemLabel: 'Value', max: 8, group: 'About page',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 60 },
      { name: 'body', label: 'Text', type: 'textarea', required: true, max: 300 }]
  },

  // Forms
  { name: 'budgetOptions', label: 'Contact form budget options', type: 'stringList', max: 8, group: 'Forms' },
  { name: 'bookingTimes', label: 'Booking time slots', type: 'stringList', max: 12, group: 'Forms', help: 'Bangladesh time, e.g. "10:30 AM".' },
  { name: 'notifyEmail', label: 'Send form submissions to', type: 'email', group: 'Forms', help: 'Defaults to the contact email. Submissions are always saved under Leads.' },

  // Footer
  { name: 'newsletterTitle', label: 'Newsletter title', type: 'text', max: 80, group: 'Footer', half: true },
  { name: 'newsletterText', label: 'Newsletter text', type: 'text', max: 160, group: 'Footer', half: true },

  // SEO
  { name: 'seoTitle', label: 'Default page title', type: 'text', max: 70, group: 'SEO' },
  { name: 'seoDescription', label: 'Default description', type: 'textarea', max: 170, group: 'SEO' },
  { name: 'ogImage', label: 'Social share image', type: 'image', group: 'SEO', help: '1200×630 recommended.' }];
