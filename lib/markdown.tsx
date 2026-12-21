import React from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';

/**
 * Renders admin-written Markdown (blog posts, legal pages).
 * react-markdown never renders raw HTML and strips unsafe URLs (javascript: etc.),
 * so content from the dashboard cannot inject scripts into the public site.
 */
const components: Components = {
  h2: (p) => <h2 className="mt-12 font-display text-2xl font-semibold text-ink" {...p} />,
  h3: (p) => <h3 className="mt-8 font-display text-xl font-semibold text-ink" {...p} />,
  p: (p) => <p className="mt-5 leading-relaxed text-muted" {...p} />,
  ul: (p) => <ul className="mt-5 list-disc space-y-2 pl-6 text-muted" {...p} />,
  ol: (p) => <ol className="mt-5 list-decimal space-y-2 pl-6 text-muted" {...p} />,
  li: (p) => <li className="leading-relaxed" {...p} />,
  a: ({ href, ...p }) => {
    const external = href?.startsWith('http');
    return <a href={href} className="font-medium text-accent underline-offset-2 hover:underline" {...external ? { target: '_blank', rel: 'noopener noreferrer' } : {}} {...p} />;
  },
  blockquote: (p) => <blockquote className="mt-6 border-l-4 border-accent/40 pl-5 italic text-ink" {...p} />,
  code: (p) => <code className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[0.9em] text-ink" {...p} />,
  pre: (p) => <pre className="mt-6 overflow-x-auto rounded-2xl bg-slate-900 p-5 text-sm text-slate-100 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-slate-100" {...p} />,
  strong: (p) => <strong className="font-semibold text-ink" {...p} />,
  hr: () => <hr className="my-10 border-border" />,
  // eslint-disable-next-line @next/next/no-img-element -- arbitrary-size images inside articles
  img: ({ src, alt }) => typeof src === 'string' ? <img src={src} alt={alt ?? ''} loading="lazy" className="mt-6 rounded-2xl" /> : null
};

export function Markdown({ children }: { children: string }) {
  return <ReactMarkdown components={components}>{children}</ReactMarkdown>;
}

export function readingTime(markdown: string): string {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 220))} min`;
}
