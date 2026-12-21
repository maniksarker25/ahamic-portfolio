/**
 * Starting content for an empty database (used by scripts/seed.ts).
 *
 * This is the content the site had before it became database-driven. Items that were
 * placeholders (team, testimonials, map numbers, jobs, blog, pricing) are seeded as
 * *unpublished*: they are in the dashboard ready to edit, but hidden on the website
 * until real information is filled in and they are published.
 */
import type { Settings } from '../lib/content/types';

const img = (url: string, width: number, height: number, alt = '') => ({ url, width, height, alt });

const IMAGES = {
  TEAM_COLLABORATION: img('/ahamic_team_collaboration.jpg', 1376, 768, 'Team collaborating'),
  TEAM_DEV: img('/team_dev_1.jpg', 896, 1200, 'Developer at work'),
  TEAM_DESIGNER: img('/team_dev_2.jpg', 896, 1200, 'Designer at work'),
  TEAM_PAIR: img('/team_dev_3.jpg', 896, 1200, 'Engineers reviewing code'),
  PROJECT_SAAS: img('/ahamic_light_dashboard.jpg', 1376, 768),
  PROJECT_PAYMENTS: img('/80b80db9-5472-4e5c-91e1-09bfcef8ccc4.jpg', 1200, 896),
  PROJECT_HEALTHCARE: img('/f4326ad9-4fb9-488e-9fcd-c2dffa3c2af8.jpg', 1200, 896),
  PROJECT_LOGISTICS: img('/1fa0da71-de38-41c2-b608-577a61facba6.jpg', 1200, 896)
};

export const SETTINGS: Settings = {
  siteName: 'Ahamic Solutions',
  tagline: 'Software Development & Digital Solutions Company',
  subline: 'Ahamic Solutions is a software development company providing web development, mobile app development, SaaS, UI/UX design, and custom software solutions.',
  logo: null,
  email: 'ahamicsolutions@gmail.com',
  phone: '+880 1575-890667',
  phoneIntl: '+8801575890667',
  whatsapp: '',
  address: 'Dhaka, Bangladesh',
  mapEmbedUrl: '',
  socials: [
    { platform: 'Facebook', url: 'https://www.facebook.com/ahamicsolutions' },
    { platform: 'LinkedIn', url: 'https://www.linkedin.com/company/ahamicsolutions' }],
  heroBadge: 'Ahamic Solutions · Software Development Company',
  heroTitle: 'Software Development &',
  heroHighlight: 'Digital Solutions',
  heroSubtitle: '',
  heroPrimaryLabel: 'Book a free call',
  heroSecondaryLabel: 'See our work',
  heroSecondaryUrl: '/portfolio',
  heroImage1: IMAGES.TEAM_DEV,
  heroImage2: IMAGES.TEAM_DESIGNER,
  heroImage3: IMAGES.TEAM_PAIR,
  heroImage4: IMAGES.TEAM_COLLABORATION,
  stats: [
    { value: 30, suffix: '+', label: 'Projects completed' },
    { value: 5, suffix: '+', label: 'Team members' },
    { value: 95, suffix: '%', label: 'Client satisfaction' },
    { value: 5, suffix: '+', label: 'Years experience' }],
  why: [
    { title: 'Experienced team', body: 'Your project is handled by experienced designers and engineers who have shipped real products.' },
    { title: 'Design & engineering, unified', body: 'One accountable team owns the outcome from first sketch to production deploy, so nothing gets lost in translation.' },
    { title: 'Built to scale', body: 'Clean architecture, testing and monitoring from day one — so your product grows without rewrites.' },
    { title: 'Radical transparency', body: 'Shared roadmaps, regular demos, and honest tradeoffs. You always know exactly where things stand.' }],
  process: [
    { title: 'Discovery', body: 'We align on goals, users, constraints, and what success actually looks like.' },
    { title: 'Research', body: 'Market, competitor, and user research to ground every decision in evidence.' },
    { title: 'Planning', body: 'Scope, architecture, and a realistic roadmap with clear milestones.' },
    { title: 'Wireframes', body: 'Low-fidelity flows to validate structure before a single pixel is polished.' },
    { title: 'UI Design', body: 'High-fidelity, on-brand interfaces with a complete design system.' },
    { title: 'Development', body: 'Clean, tested, production-grade code shipped in tight iterations.' },
    { title: 'QA Testing', body: 'Automated and manual testing across devices, edge cases, and load.' },
    { title: 'Deployment', body: 'Careful releases with monitoring and rollback in place.' },
    { title: 'Maintenance', body: 'Ongoing optimization, support, and iteration as you scale.' }],
  industries: ['Startups', 'SaaS', 'Healthcare', 'FinTech', 'EdTech', 'Real Estate', 'Logistics', 'E-commerce', 'Travel', 'Hospitality', 'Marketplaces', 'Booking Platforms'],
  technologies: [
    { group: 'Frontend', items: ['React', 'Next.js', 'TypeScript', 'Tailwind'] },
    { group: 'Backend', items: ['Node.js', 'Python', 'GraphQL'] },
    { group: 'Database', items: ['PostgreSQL', 'MongoDB', 'Redis', 'MySQL'] },
    { group: 'Cloud', items: ['AWS', 'Vercel', 'Cloudflare'] },
    { group: 'DevOps', items: ['Docker', 'GitHub Actions'] },
    { group: 'AI', items: ['OpenAI', 'LangChain'] },
    { group: 'Mobile', items: ['React Native', 'Flutter'] },
    { group: 'Payments', items: ['Stripe', 'PayPal', 'SSLCommerz'] }],
  aboutTitle: 'A studio built on craft, candor, and consequence.',
  aboutStory: 'Ahamic Solutions started with a simple conviction: the best software comes from small teams who care deeply and stay accountable. That is still exactly how we work.',
  values: [
    { title: 'Craft over volume', body: 'We take fewer projects so each one gets the attention it deserves.' },
    { title: 'Outcomes over output', body: 'Shipping is the start, not the goal. We measure ourselves against your results.' },
    { title: 'Honesty over comfort', body: 'We tell you what we would do if it were our own company — even when it is hard to hear.' },
    { title: 'Ownership over ego', body: 'We leave you with clean code, clear docs, and a team that can run without us.' }],
  budgetOptions: ['Under $2,000', '$2,000 – $5,000', '$5,000 – $15,000', '$15,000+', 'Not sure yet'],
  bookingTimes: ['10:00 AM', '11:30 AM', '2:00 PM', '3:30 PM', '5:00 PM'],
  notifyEmail: '',
  newsletterTitle: 'Get sharp product insight, monthly.',
  newsletterText: 'No noise. Just what we are learning building software.',
  seoTitle: '',
  seoDescription: '',
  ogImage: IMAGES.TEAM_COLLABORATION
};

const SERVICE_FEATURES = [
  { title: 'Discovery & strategy', body: 'We start by understanding your users, constraints, and what success actually means.' },
  { title: 'Design & prototyping', body: 'High-fidelity interfaces backed by a reusable design system.' },
  { title: 'Engineering', body: 'Clean, tested, production-grade code shipped in tight iterations.' },
  { title: 'Launch & iterate', body: 'Careful deploys, monitoring, and ongoing optimization.' }];

const SERVICE_BENEFITS = [
  'A team accountable to your outcomes, not billable hours.',
  'A complete, documented deliverable you fully own.',
  'Transparent timelines with regular demos and honest tradeoffs.',
  'Architecture and design built to scale without rewrites.'];

const service = (slug: string, title: string, icon: string, category: string, blurb: string) => ({
  slug, title, icon, category, blurb,
  overview: `Our ${title.toLowerCase()} work combines careful craft with a disciplined process, so you get results that look great and hold up in production.`,
  image: null, features: SERVICE_FEATURES, benefits: SERVICE_BENEFITS, seoTitle: '', seoDescription: '', published: true
});

export const SERVICES = [
  service('ui-ux-design', 'UI/UX Design', 'PenTool', 'Design', 'Research-driven interfaces that turn complexity into clarity.'),
  service('product-design', 'Product Design', 'Box', 'Design', 'End-to-end product thinking from insight to shipped experience.'),
  service('graphics-design', 'Graphics Design', 'Palette', 'Design', 'Visual systems and assets crafted for pixel-perfect impact.'),
  service('branding', 'Branding', 'BadgeCheck', 'Design', 'Identities that feel inevitable — memorable, cohesive, premium.'),
  service('web-development', 'Web Development', 'Code', 'Engineering', 'Blazing-fast, accessible web apps built on modern foundations.'),
  service('mobile-app-development', 'Mobile App Development', 'Smartphone', 'Engineering', 'Native-grade iOS & Android experiences your users love.'),
  service('software-development', 'Software Development', 'Cpu', 'Engineering', 'Robust, maintainable systems engineered to last.'),
  service('saas-development', 'SaaS Development', 'Layers', 'Engineering', 'Multi-tenant platforms designed to scale from day one.'),
  service('mvp-development', 'MVP Development', 'Rocket', 'Engineering', 'Validate fast with a lovable, launch-ready first release.'),
  service('erp-development', 'ERP Development', 'Database', 'Engineering', 'Operational systems that unify and streamline your business.'),
  service('crm-development', 'CRM Development', 'Users', 'Engineering', 'Customer platforms that turn relationships into revenue.'),
  service('api-development', 'API Development', 'Plug', 'Engineering', 'Well-documented, secure APIs that power everything.'),
  service('third-party-integration', 'Third-party Integration', 'Link', 'Engineering', 'Seamless connections across your entire tool stack.'),
  service('ai-integration', 'AI Integration', 'Sparkles', 'Engineering', 'Practical AI that adds real leverage, not novelty.'),
  service('cloud-solutions', 'Cloud Solutions', 'Cloud', 'Engineering', 'Resilient cloud architecture with cost under control.'),
  service('website-maintenance', 'Website Maintenance', 'Wrench', 'Growth', 'Proactive care that keeps everything fast and secure.'),
  service('performance-optimization', 'Performance Optimization', 'Gauge', 'Growth', 'Measurable speed, reliability, and Core Web Vitals wins.'),
  service('technical-consulting', 'Technical Consulting', 'Lightbulb', 'Growth', 'Experienced guidance on architecture, hiring, and strategy.')];

const project = (p: { slug: string; title: string; client: string; category: string; year: string; summary: string; image: ReturnType<typeof img>; metrics: { label: string; value: string }[] }) => ({
  ...p,
  image: { ...p.image, alt: p.title },
  featured: true, liveUrl: '', duration: '', challenge: '', solution: '', results: '', stack: [], gallery: [],
  testimonialQuote: '', testimonialAuthor: '', published: true
});

export const PROJECTS = [
  project({ slug: 'saas-dashboard', title: 'Custom SaaS platform & analytics dashboard', client: 'Software Client', category: 'SaaS Development', year: '2025', summary: 'Designed and engineered a high-performance analytics dashboard, simplifying user workflows and data visualizations.', image: IMAGES.PROJECT_SAAS, metrics: [{ label: 'Workflow speed', value: '1.5x' }, { label: 'User adoption', value: '92%' }] }),
  project({ slug: 'e-commerce-portal', title: 'Modern and accessible e-commerce platform', client: 'Retail Partner', category: 'Web Development', year: '2024', summary: 'Developed a robust, search-optimized e-commerce storefront with dynamic cart logic and secure payment integrations.', image: IMAGES.PROJECT_PAYMENTS, metrics: [{ label: 'Page load time', value: '-45%' }, { label: 'Conversion rate', value: '+12%' }] }),
  project({ slug: 'hospital-management', title: 'Internal management system for clinical workflows', client: 'Healthcare Partner', category: 'Software Development', year: '2025', summary: 'Built a secure, custom administration platform to manage scheduling, billing, and patient records securely.', image: IMAGES.PROJECT_HEALTHCARE, metrics: [{ label: 'Admin time saved', value: '30%' }, { label: 'Uptime', value: '99.9%' }] }),
  project({ slug: 'logistics-tracker', title: 'Real-time tracking and delivery management app', client: 'Logistics Client', category: 'Mobile App Development', year: '2024', summary: 'Engineered a cross-platform mobile app for real-time tracking, offline sync, and delivery routing.', image: IMAGES.PROJECT_LOGISTICS, metrics: [{ label: 'On-time delivery', value: '+15%' }, { label: 'Manual work', value: '-50%' }] })];

// Placeholder people (illustrated avatars). Unpublished until replaced with the real team.
export const TEAM = [
  ['Amir Haque', 'Founder & Principal Engineer', 'amir-haque', '#cfe9fb'],
  ['Nadia Rahman', 'Head of Design', 'nadia-rahman', '#fdd8ef'],
  ['Lamia Chowdhury', 'Lead Frontend Engineer', 'lamia-chowdhury', '#d7fbe8'],
  ['Tanvir Hossain', 'Senior Backend Engineer', 'tanvir-hossain', '#dcd5fd'],
  ['Sadia Karim', 'QA & Test Engineer', 'sadia-karim', '#ffe8cc'],
  ['Rafiq Ahmed', 'Project Manager', 'rafiq-ahmed', '#d9f2f7']].map(([name, role, file, bg]) => ({
  name, role, bg, photo: img(`/team/${file}.svg`, 280, 280, name), linkedin: '', bio: '', published: false
}));

export const PRICING = [
  { name: 'Starter', price: '$1,500', period: '/ project', ctaLabel: 'Get started', featured: false, desc: 'A focused website or prototype for a single big idea.', features: ['Discovery call', 'UX & UI design', 'Responsive website', 'Basic SEO setup', '1 month support'], published: false },
  { name: 'Growth', price: '$5,000', period: '/ project', ctaLabel: 'Get started', featured: true, desc: 'A complete web or mobile product, designed and built end-to-end.', features: ['Design + development', 'Admin dashboard', 'Weekly demos', 'QA & testing', 'Analytics setup', '3 months support'], published: false },
  { name: 'Partner', price: 'Custom', period: '', ctaLabel: 'Talk to us', featured: false, desc: 'A long-term partnership for products that keep growing.', features: ['Dedicated team', 'Architecture & strategy', 'Priority support', 'Monthly roadmap', 'Maintenance included'], published: false }];

// Example quotes only — replace with real client feedback before publishing.
export const TESTIMONIALS = [
  { name: 'Client name', role: 'CTO', company: 'Company', rating: 5, quote: 'Replace this with a real quote from a client — real testimonials build far more trust than polished ones.', avatar: null, published: false }];

export const FAQS = [
  { question: 'How do engagements typically work?', answer: 'Most clients start with a short discovery call to align on scope and approach, then move into a fixed-scope build or an ongoing partnership. We tailor the model to your stage and goals.' },
  { question: 'How fast can we get started?', answer: 'For most projects we can kick off within one to two weeks.' },
  { question: 'Do you work with existing teams and codebases?', answer: 'Absolutely. We regularly work alongside in-house teams, adopt existing stacks, and improve legacy systems without disruptive rewrites.' },
  { question: 'What does pricing look like?', answer: 'We offer fixed-scope project pricing and monthly retainers. After a short discovery call we send a clear, itemised proposal — no surprises.' },
  { question: 'Who owns the code and IP?', answer: 'You do — fully. All source code, design files, and intellectual property transfer to you.' },
  { question: 'Can you help with maintenance after launch?', answer: 'Yes. Many clients continue with us for ongoing optimization, support, and iteration. We also provide thorough handoff documentation if you prefer to run it in-house.' }].map((f) => ({ ...f, published: true }));

export const BLOG = [
  { slug: 'design-systems-that-scale', title: 'Design systems that actually scale', category: 'Design', date: '2026-06-01', excerpt: 'The organizational patterns behind design systems that survive contact with real product teams.' },
  { slug: 'shipping-ai-features', title: 'Shipping AI features people trust', category: 'AI', date: '2026-05-01', excerpt: 'How to move past demos and build AI experiences that earn their place in production.' },
  { slug: 'the-mvp-trap', title: 'The MVP trap (and how to avoid it)', category: 'Product', date: '2026-04-01', excerpt: 'Minimum viable does not mean minimum quality. Where teams go wrong, and what to do instead.' }].map((p) => ({
  ...p, author: '', cover: null, content: `${p.excerpt}\n\n## Write the article here\n\nThis post is a draft. Edit it in the dashboard and publish when it is ready.`, published: false
}));

export const JOBS = [
  { title: 'Full-Stack Engineer', team: 'Engineering', location: 'Dhaka / Remote', type: 'Full-time', applyUrl: '', description: '', published: false }];

export const CLIENTS: never[] = [];

// Map data from the old site. Unpublished: please enter your real client countries and counts.
export const COUNTRIES = [
  ['us', 'United States', '🇺🇸', 'North America', 180, 390],
  ['ca', 'Canada', '🇨🇦', 'North America', 200, 320],
  ['gb', 'United Kingdom', '🇬🇧', 'Europe', 402, 376],
  ['de', 'Germany', '🇩🇪', 'Europe', 428, 388],
  ['ae', 'United Arab Emirates', '🇦🇪', 'Middle East', 533, 468],
  ['in', 'India', '🇮🇳', 'Asia', 600, 475],
  ['sg', 'Singapore', '🇸🇬', 'Asia', 659, 527],
  ['au', 'Australia', '🇦🇺', 'Oceania', 730, 620]].map(([code, name, flag, region, x, y]) => ({
  code, name, flag, region, clients: 1, text: '', x, y, published: false
}));

const legal = (slug: string, title: string, intro: string, sections: [string, string][]) => ({
  slug, title, intro, content: sections.map(([h, p]) => `## ${h}\n\n${p}`).join('\n\n'), published: true
});

export const LEGAL = [
  legal('privacy', 'Privacy Policy', 'Your privacy matters to us. This policy explains what we collect, why, and how we protect it.', [
    ['Information we collect', 'We collect only what you send us through our forms — such as your name, email, phone and project details — and basic, anonymous information about how the site is used. We never sell your data.'],
    ['How we use it', 'To respond to your enquiries, provide our services, and send updates you have opted into.'],
    ['Data protection', 'We use industry-standard security practices to keep your information safe, and limit access to the people who need it.'],
    ['Your rights', 'You can request access to, correction of, or deletion of your data at any time by contacting us.']]),
  legal('terms', 'Terms & Conditions', 'These terms govern your use of the Ahamic Solutions website and services.', [
    ['Use of our site', 'You may use our site for lawful purposes only. Content is provided for information and may change without notice.'],
    ['Intellectual property', 'All content on this site is owned by Ahamic Solutions unless otherwise stated. Client work IP transfers per individual agreements.'],
    ['Engagements', 'Specific project terms are governed by the individual agreement signed for each engagement.'],
    ['Liability', 'Our site is provided as-is. We are not liable for indirect damages arising from its use.']]),
  legal('cookies', 'Cookie Policy', 'This policy explains how and why we use cookies on our website.', [
    ['What cookies are', 'Small text files stored on your device that help websites function and understand usage.'],
    ['Cookies we use', 'Only essential cookies needed for the site to work. We do not use advertising cookies.'],
    ['Managing cookies', 'You can control or delete cookies through your browser settings at any time.']])];
