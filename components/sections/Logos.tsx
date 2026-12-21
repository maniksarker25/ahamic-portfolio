import React from 'react';
import Image from 'next/image';
import { getPublished } from '@/lib/data';
import type { Client } from '@/lib/content/types';

function ClientMark({ client }: { client: Client }) {
  const mark = client.logo ?
  <Image
    src={client.logo.url}
    alt={client.logo.alt || client.name}
    width={client.logo.width}
    height={client.logo.height}
    className="h-8 w-auto max-w-[140px] object-contain opacity-60 grayscale transition hover:opacity-100 hover:grayscale-0" /> :
  <span className="whitespace-nowrap font-display text-xl font-medium text-muted/70">{client.name}</span>;
  return client.url ? <a href={client.url} target="_blank" rel="noopener noreferrer">{mark}</a> : mark;
}

/** "Trusted by" strip. Hidden until real clients are added in Admin → Clients. */
export async function Logos() {
  const clients = await getPublished('clients');
  if (!clients.length) return null;

  const list = (hidden: boolean) =>
  <ul className="flex shrink-0 items-center gap-16 pr-16" aria-hidden={hidden || undefined}>
      {clients.map((c) => <li key={c.id}><ClientMark client={c} /></li>)}
    </ul>;

  return (
    <div className="w-full py-12">
      <p className="mb-8 text-center text-xs uppercase tracking-[0.25em] text-muted">Trusted by</p>
      <div className="relative flex overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-bg to-transparent" aria-hidden />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-bg to-transparent" aria-hidden />
        <div className="flex min-w-full shrink-0 animate-marquee items-center">
          {list(false)}
          {list(true)}
        </div>
      </div>
    </div>);

}
