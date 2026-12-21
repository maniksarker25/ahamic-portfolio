"use client";

import React, { useEffect, useState } from 'react';
import { Section } from '../shared/Section';
import { Reveal } from '../shared/Reveal';
import { GlobeIcon, UsersIcon } from 'lucide-react';

import type { Country } from '@/lib/content/types';

interface ClientCountry {
  id: string;
  name: string;
  flag: string;
  /** Marker position in SVG map units; null = computed from the country's shape. */
  x: number | null;
  y: number | null;
  clients: number | null;
  text: string;
  region: string;
}

const VIEWBOX = { x: 30.767, y: 241.591, w: 784.077, h: 458.627 };

// SVG viewBox: 30.767 241.591 784.077 458.627 — convert map coordinates to container percentages.
function getCoordinates(x: number, y: number) {
  const left = ((x - VIEWBOX.x) / VIEWBOX.w) * 100;
  const top = ((y - VIEWBOX.y) / VIEWBOX.h) * 100;
  return { left: `${left}%`, top: `${top}%` };
}

/** Static styles for the injected SVG: base land colour + highlighted client countries. */
function baseMapCss(countries: ClientCountry[]) {
  return `
  #world-map { width: 100%; height: 100%; }
  #world-map path {
    fill: #cbd5e1;
    stroke: #94a3b8;
    stroke-width: 0.8px;
    transition: fill 0.3s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
${countries.map((c) => `
  #world-map #${c.id}, #world-map g#${c.id} path, #world-map path[id="_${c.id}"] {
    fill: rgba(0, 82, 255, 0.15) !important;
    stroke: rgba(0, 82, 255, 0.5) !important;
    stroke-width: 1.2px !important;
  }`).join("")}
`;
}

export function GlobalMap({ countries: input }: { countries: Country[] }) {
  // Codes end up in CSS selectors, so only plain two-letter codes are accepted.
  const base: ClientCountry[] = input
    .map((c) => ({ id: c.code.trim().toLowerCase(), name: c.name, flag: c.flag, x: c.x, y: c.y, clients: c.clients, text: c.text, region: c.region }))
    .filter((c) => /^[a-z]{2}$/.test(c.id));
  const [auto, setAuto] = useState<Record<string, { x: number; y: number }>>({});
  const mapRef = React.useRef<HTMLDivElement>(null);
  const [svgContent, setSvgContent] = useState<string>('');
  const COUNTRIES = base
    .map((c) => ({ ...c, x: c.x ?? auto[c.id]?.x ?? null, y: c.y ?? auto[c.id]?.y ?? null }));
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<ClientCountry | null>(null);

  // Load SVG from the public folder
  useEffect(() => {
    fetch('/world-map.svg')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load map');
        return res.text();
      })
      .then((data) => {
        // Find the <svg element and add class/id attributes if missing
        setSvgContent(data);
      })
      .catch(() => setSvgContent(''));
  }, []);

  // Markers without a manual position are placed at the centre of the country's shape.
  useEffect(() => {
    if (!svgContent || !mapRef.current) return;
    const found: Record<string, { x: number; y: number }> = {};
    for (const c of base) {
      if (c.x !== null && c.y !== null) continue;
      const el = mapRef.current.querySelector<SVGGraphicsElement>(`[id="${c.id}"], [id="_${c.id}"]`);
      if (!el) continue;
      const box = el.getBBox();
      found[c.id] = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    }
    setAuto(found);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- recompute only when the map loads
  }, [svgContent]);

  // Handle country hover inside SVG
  const handleMouseOver = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as SVGElement;
    if (target.tagName === 'path') {
      let id = target.id;
      if (!id && target.parentElement?.tagName === 'g') {
        id = target.parentElement.id;
      }
      if (id) {
        // Strip leading underscore if present in SVG ID
        const normalizedId = id.startsWith('_') ? id.substring(1) : id;
        // Only trigger hover state if the country is one of our active client locations
        if (COUNTRIES.some((c) => c.id === normalizedId)) {
          setHoveredCountry(normalizedId);
        }
      }
    }
  };

  const handleMouseOut = () => {
    setHoveredCountry(null);
  };

  const hoverStyleRule = hoveredCountry
    ? `
      #world-map #${hoveredCountry},
      #world-map g#${hoveredCountry} path,
      #world-map path[id="_${hoveredCountry}"] {
        fill: rgba(0, 82, 255, 0.28) !important;
        stroke: rgba(0, 82, 255, 0.9) !important;
        stroke-width: 1.5px !important;
        filter: drop-shadow(0 0 8px rgba(0, 82, 255, 0.3)) !important;
      }
    `
    : '';

  // Get active country matching hover or selection
  const activeDetail =
    COUNTRIES.find((c) => c.id === hoveredCountry) ||
    selectedCountry ||
    COUNTRIES[0];

  if (!activeDetail) return null;

  return (
    <Section className="py-20 md:py-28 bg-[#f1f5f9] border-y border-slate-200/80 text-slate-900 relative overflow-hidden" id="global-presence">
      {/* Decorative background grid and glow */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.04)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-70" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Styled SVG inject CSS */}
      <style dangerouslySetInnerHTML={{ __html: baseMapCss(COUNTRIES) + hoverStyleRule }} />

      <div className="relative z-10">
        {/* Header */}
        <div className="max-w-3xl mb-16">
          <Reveal>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-blue-200 bg-blue-50 text-xs text-blue-700 font-semibold mb-4 tracking-wide uppercase">
              <GlobeIcon className="w-3.5 h-3.5 animate-pulse" />
              Global Footprint
            </div>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="font-display text-4xl font-semibold text-slate-900 sm:text-5xl tracking-tight mb-4">
              Where our <span className="bg-gradient-to-r from-slate-900 via-accent to-blue-600 bg-clip-text text-transparent">clients are</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-lg text-slate-600">
              We work with teams across borders, fully remote, from Dhaka. Hover or tap a highlighted country to explore.
            </p>
          </Reveal>
        </div>

        {/* Map Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:items-stretch">
          {/* Map display */}
          <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-3xl p-4 md:p-8 relative flex flex-col justify-center items-center shadow-lg shadow-slate-900/5">
            <div 
              ref={mapRef}
              className="relative w-full aspect-[784/459] select-none"
              onMouseOver={handleMouseOver}
              onMouseOut={handleMouseOut}
            >
              {/* World Map SVG */}
              {svgContent ? (
                <div 
                  className="w-full h-full text-slate-600"
                  dangerouslySetInnerHTML={{ __html: svgContent }} 
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-slate-100 rounded-2xl">
                  <span className="text-sm text-slate-500 animate-pulse">Loading global node network...</span>
                </div>
              )}

              {/* Glowing interactive markers */}
              {COUNTRIES.map((c) => {
                if (c.x === null || c.y === null) return null;
                const coords = getCoordinates(c.x, c.y);
                const isHovered = hoveredCountry === c.id;
                const isSelected = selectedCountry?.id === c.id;

                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCountry(isSelected ? null : c)}
                    onMouseEnter={() => setHoveredCountry(c.id)}
                    onMouseLeave={() => setHoveredCountry(null)}
                    style={{ left: coords.left, top: coords.top }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group z-20 pointer-events-auto"
                    aria-label={`Show ${c.name} stats`}
                  >
                    {/* Ring Pulse animation */}
                    <span className={`absolute inset-0 w-8 h-8 -left-2 -top-2 rounded-full bg-accent/20 transition-all duration-300 ${
                      isHovered || isSelected ? 'scale-125 bg-accent/40' : 'scale-100'
                    }`}>
                      <span className="absolute inset-0 rounded-full bg-accent/50 animate-ping opacity-75" />
                    </span>

                    {/* Pin center core */}
                    <span className={`relative flex items-center justify-center w-4 h-4 rounded-full border bg-white transition-all duration-300 ${
                      isHovered || isSelected 
                        ? 'border-accent shadow-[0_0_15px_rgba(0,82,255,0.5)] scale-110' 
                        : 'border-accent/40 shadow-sm'
                    }`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                    </span>

                    {/* Pop-up tooltip directly above the pin (Desktop hover) */}
                    <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-3 bg-slate-900 border border-slate-800 text-white rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap shadow-2xl transition-all duration-300 pointer-events-none ${
                      isHovered ? 'opacity-100 translate-y-0 visible scale-100' : 'opacity-0 translate-y-1 invisible scale-95'
                    }`}>
                      <div className="flex items-center gap-1.5">
                        <span className="text-base">{c.flag}</span>
                        <span>{c.name}</span>
                        <span className="text-blue-300 bg-blue-500/20 px-1.5 py-0.5 rounded text-[10px]">
                          {c.clients ?? 0} {c.clients === 1 ? 'client' : 'clients'}
                        </span>
                      </div>
                      {/* Arrow tail */}
                      <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 border-r border-b border-slate-800 rotate-45" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Details & Sidebar Panel */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* Active details card */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 relative overflow-hidden group min-h-[180px] flex flex-col justify-between shadow-lg shadow-slate-900/5">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                <UsersIcon className="w-24 h-24 text-accent" />
              </div>

              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-4xl">{activeDetail.flag}</span>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-slate-900">{activeDetail.name}</h3>
                    <p className="text-xs text-slate-500 font-mono uppercase tracking-widest">{activeDetail.region}</p>
                  </div>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-6">
                  {activeDetail.text}
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-blue-50 text-accent">
                    <UsersIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-lg font-bold text-slate-900 leading-none">{activeDetail.clients ?? '—'}</div>
                    <div className="text-[10px] text-slate-500 uppercase tracking-wider">Clients</div>
                  </div>
                </div>
              </div>
            </div>

            {/* List panel */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 flex-1 flex flex-col min-h-[250px] shadow-lg shadow-slate-900/5">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Active Regions</h4>
              <div className="overflow-y-auto h-0 flex-grow pr-1 custom-scrollbar space-y-1">
                {COUNTRIES.map((c) => {
                  const isHovered = hoveredCountry === c.id;
                  const isSelected = selectedCountry?.id === c.id;

                  return (
                    <button
                      key={c.id}
                      onMouseEnter={() => setHoveredCountry(c.id)}
                      onMouseLeave={() => setHoveredCountry(null)}
                      onClick={() => setSelectedCountry(isSelected ? null : c)}
                      className={`w-full flex items-center justify-between p-3 rounded-2xl border text-left transition-all ${
                        isHovered || isSelected
                          ? 'bg-blue-50/80 border-blue-200 text-slate-900 pl-4 shadow-sm'
                          : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{c.flag}</span>
                        <span className="text-sm font-medium">{c.name}</span>
                      </div>
                      <span className={`text-xs font-mono px-2 py-0.5 rounded-full ${
                        isHovered || isSelected ? 'bg-accent text-white' : 'bg-slate-100 border border-slate-200 text-slate-600'
                      }`}>
                        {c.clients ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
