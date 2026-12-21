import type { IconName } from './icons';

/** An image stored on Cloudinary (or, for seeded content, under /public). */
export type ImageValue = {
  url: string;
  width: number;
  height: number;
  alt?: string;
  /** Cloudinary public_id — used to delete the asset when it is replaced or removed. */
  publicId?: string;
};

/** Fields every collection document has. */
export type DocMeta = {
  id: string;
  order: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Service = DocMeta & {
  title: string;
  slug: string;
  category: string;
  icon: IconName;
  blurb: string;
  overview: string;
  image: ImageValue | null;
  features: { title: string; body: string }[];
  benefits: string[];
  seoTitle: string;
  seoDescription: string;
};

export type Project = DocMeta & {
  title: string;
  slug: string;
  client: string;
  category: string;
  year: string;
  featured: boolean;
  summary: string;
  image: ImageValue | null;
  liveUrl: string;
  duration: string;
  metrics: { value: string; label: string }[];
  challenge: string;
  solution: string;
  results: string;
  stack: string[];
  gallery: { image: ImageValue | null; caption: string }[];
  testimonialQuote: string;
  testimonialAuthor: string;
};

export type TeamMember = DocMeta & {
  name: string;
  role: string;
  photo: ImageValue | null;
  bg: string;
  linkedin: string;
  bio: string;
};

export type PricingPlan = DocMeta & {
  name: string;
  price: string;
  period: string;
  ctaLabel: string;
  featured: boolean;
  desc: string;
  features: string[];
};

export type Testimonial = DocMeta & {
  name: string;
  role: string;
  company: string;
  rating: number | null;
  quote: string;
  avatar: ImageValue | null;
};

export type Faq = DocMeta & { question: string; answer: string };

export type BlogPost = DocMeta & {
  title: string;
  slug: string;
  category: string;
  date: string;
  author: string;
  excerpt: string;
  cover: ImageValue | null;
  content: string;
};

export type Job = DocMeta & {
  title: string;
  team: string;
  location: string;
  type: string;
  applyUrl: string;
  description: string;
};

export type Client = DocMeta & { name: string; url: string; logo: ImageValue | null };

export type Country = DocMeta & {
  name: string;
  code: string;
  flag: string;
  region: string;
  clients: number | null;
  text: string;
  x: number | null;
  y: number | null;
};

export type LegalDoc = DocMeta & { title: string; slug: string; intro: string; content: string };

export type Settings = {
  siteName: string;
  tagline: string;
  subline: string;
  logo: ImageValue | null;
  email: string;
  phone: string;
  phoneIntl: string;
  whatsapp: string;
  address: string;
  mapEmbedUrl: string;
  socials: { platform: string; url: string }[];
  heroBadge: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  heroPrimaryLabel: string;
  heroSecondaryLabel: string;
  heroSecondaryUrl: string;
  heroImage1: ImageValue | null;
  heroImage2: ImageValue | null;
  heroImage3: ImageValue | null;
  heroImage4: ImageValue | null;
  stats: { value: number; suffix: string; label: string }[];
  why: { title: string; body: string }[];
  process: { title: string; body: string }[];
  industries: string[];
  technologies: { group: string; items: string[] }[];
  aboutTitle: string;
  aboutStory: string;
  values: { title: string; body: string }[];
  budgetOptions: string[];
  bookingTimes: string[];
  notifyEmail: string;
  newsletterTitle: string;
  newsletterText: string;
  seoTitle: string;
  seoDescription: string;
  ogImage: ImageValue | null;
};

export type CollectionTypes = {
  services: Service;
  projects: Project;
  team: TeamMember;
  pricing: PricingPlan;
  testimonials: Testimonial;
  faqs: Faq;
  blog: BlogPost;
  jobs: Job;
  clients: Client;
  countries: Country;
  legal: LegalDoc;
};

export type Lead = {
  id: string;
  type: 'contact' | 'booking' | 'newsletter';
  status: 'new' | 'contacted' | 'won' | 'lost' | 'spam';
  name: string;
  email: string;
  company: string;
  phone: string;
  budget: string;
  message: string;
  slot: string;
  note: string;
  emailed: boolean;
  createdAt: string;
};
