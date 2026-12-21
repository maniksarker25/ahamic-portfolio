'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import type { ImageValue, Settings } from '../../lib/content/types';

/*
  TeamGridShowcase — staggered "arch" mosaic shown under the hero CTAs.

  Desktop (lg+): every tile is absolutely positioned inside a fixed-aspect
  canvas (DESIGN_W x DESIGN_H). Positions are expressed as percentages of that
  canvas and radii / font sizes in container-query units (cqw), so the whole
  mosaic scales proportionally with the viewport. All columns share the same
  bottom edge; their tops are staggered, and each tile has one large rounded
  corner.

  Mobile / tablet (<lg): a simpler two-column version with the same styling.

  Photos and the four stat cards come from Admin → Settings (hero photos, stats).
*/

const DESIGN_W = 1861;
const DESIGN_H = 592;

/* ── Photos & stats come from Admin → Settings → Home hero / Home sections ── */
interface Photo {
  src: string | null;
  alt: string;
  /** focal point, used for both object-position and zoom origin */
  pos?: string;
  /** optional zoom (1 = none) to show a different crop of a reused photo */
  zoom?: number;
}

type Stat = { label: string; value: string; bg: string };
type Corner = 'tl' | 'tr';

type Tile =
  | { kind: 'photo'; photo: Photo; x: number; y: number; w: number; h: number; corner: Corner; r: number; col: number }
  | { kind: 'stat'; stat: Stat; x: number; y: number; w: number; h: number; corner: Corner; r: number; col: number };

const STAT_BG = ['#cfe9fb', '#fdd8ef', '#d7fbe8', '#dcd5fd'];

/** Builds the mosaic from the four hero photos (portrait ×3, landscape ×1) and the first four stats. */
function buildLayout(images: (ImageValue | null)[], stats: Settings['stats']) {
  const [img1, img2, img3, img4] = images;
  const ph = (img: ImageValue | null | undefined, alt: string, pos?: string, zoom?: number): Photo =>
    ({ src: img?.url ?? null, alt: img?.alt || alt, pos, zoom });
  const st = (i: number): Stat => {
    const x = stats[i];
    return { label: x?.label ?? '', value: x ? `${x.value}${x.suffix}` : '', bg: STAT_BG[i] };
  };

  const PHOTOS = {
    leftTall: ph(img1, 'Developer at work', '70% 50%'),
    leftWide: ph(img4, 'Team planning session', 'center 60%'),
    portraitA: ph(img2, 'Product designer', '50% 38%', 1.6),
    centerTall: ph(img3, 'Engineers reviewing code', '55% 60%'),
    smallWide: ph(img4, 'Engineers discussing', '78% 45%', 1.5),
    portraitB: ph(img3, 'Software engineer', '92% 45%', 2),
    rightWide: ph(img4, 'Team collaborating', '30% 60%', 1.5),
    rightTall: ph(img2, 'Team member at work', '50% 50%'),
    rightSquare: ph(img1, 'Developer coding', '68% 48%', 1.7)
  };
  const STATS = { team: st(0), projects: st(1), experience: st(2), satisfaction: st(3) };

  const tiles: Tile[] = [
    { kind: 'photo', photo: PHOTOS.leftTall, x: 0, y: 0, w: 229, h: 356, corner: 'tl', r: 80, col: 0 },
    { kind: 'stat', stat: STATS.team, x: 245, y: 148, w: 201, h: 208, corner: 'tr', r: 110, col: 1 },
    { kind: 'photo', photo: PHOTOS.leftWide, x: 0, y: 373, w: 458, h: 219, corner: 'tr', r: 80, col: 0 },
    { kind: 'photo', photo: PHOTOS.portraitA, x: 478, y: 182, w: 214, h: 177, corner: 'tr', r: 90, col: 2 },
    { kind: 'stat', stat: STATS.projects, x: 478, y: 376, w: 214, h: 216, corner: 'tr', r: 120, col: 2 },
    { kind: 'photo', photo: PHOTOS.centerTall, x: 712, y: 151, w: 235, h: 441, corner: 'tr', r: 110, col: 3 },
    { kind: 'stat', stat: STATS.experience, x: 967, y: 241, w: 214, h: 208, corner: 'tl', r: 110, col: 4 },
    { kind: 'photo', photo: PHOTOS.smallWide, x: 967, y: 466, w: 214, h: 126, corner: 'tr', r: 60, col: 4 },
    { kind: 'photo', photo: PHOTOS.portraitB, x: 1201, y: 135, w: 223, h: 187, corner: 'tl', r: 90, col: 5 },
    { kind: 'stat', stat: STATS.satisfaction, x: 1440, y: 113, w: 190, h: 209, corner: 'tr', r: 100, col: 5 },
    { kind: 'photo', photo: PHOTOS.rightWide, x: 1201, y: 339, w: 429, h: 253, corner: 'tr', r: 80, col: 5 },
    { kind: 'photo', photo: PHOTOS.rightTall, x: 1650, y: 16, w: 211, h: 349, corner: 'tl', r: 100, col: 6 },
    { kind: 'photo', photo: PHOTOS.rightSquare, x: 1650, y: 382, w: 211, h: 210, corner: 'tr', r: 70, col: 6 }];

  const mobile = [
    { type: 'photo', photo: PHOTOS.leftTall, corner: 'tl' as Corner, h: 'h-56' },
    { type: 'stat', stat: STATS.team, corner: 'tr' as Corner, h: 'h-56' },
    { type: 'photo', photo: PHOTOS.centerTall, corner: 'tr' as Corner, h: 'h-56' },
    { type: 'stat', stat: STATS.projects, corner: 'tr' as Corner, h: 'h-48' },
    { type: 'photo', photo: PHOTOS.rightTall, corner: 'tl' as Corner, h: 'h-48' },
    { type: 'stat', stat: STATS.experience, corner: 'tl' as Corner, h: 'h-48' },
    { type: 'photo', photo: PHOTOS.portraitA, corner: 'tr' as Corner, h: 'h-44' },
    { type: 'stat', stat: STATS.satisfaction, corner: 'tr' as Corner, h: 'h-44' },
    { type: 'photo', photo: PHOTOS.leftWide, corner: 'tl' as Corner, h: 'h-44' }];

  return { tiles, mobile };
}

const pctX = (v: number) => `${(v / DESIGN_W) * 100}%`;
const pctY = (v: number) => `${(v / DESIGN_H) * 100}%`;
const cqw = (px: number) => `${(px / DESIGN_W) * 100}cqw`;

function radius(corner: Corner, big: string, small = '4px') {
  return corner === 'tl'
    ? `${big} ${small} ${small} ${small}`
    : `${small} ${big} ${small} ${small}`;
}

/* ── Building blocks ────────────────────────────────────────────────────── */
/** `sizes` tells the browser which resized version to download for this tile. */
function PhotoFill({ photo, sizes }: { photo: Photo; sizes: string }) {
  const zoom = photo.zoom ?? 1;
  if (!photo.src) return <div className="h-full w-full bg-gradient-to-br from-blue-100 to-sky-50" aria-hidden />;
  return (
    <Image
      src={photo.src}
      alt={photo.alt}
      fill
      sizes={sizes}
      draggable={false}
      className="object-cover transition-transform duration-700 ease-out [transform:scale(var(--z))] group-hover:[transform:scale(calc(var(--z)*1.05))]"
      style={{
        objectPosition: photo.pos ?? 'center',
        transformOrigin: photo.pos ?? 'center',
        ['--z' as string]: zoom,
      }}
    />
  );
}

function StatFill({
  stat,
  labelSize,
  valueSize,
}: {
  stat: Stat;
  labelSize: string;
  valueSize: string;
}) {
  return (
    <div
      className="flex h-full w-full flex-col justify-start"
      style={{ background: stat.bg, padding: '40% 16% 0' }}
    >
      <span className="font-sans font-medium text-slate-700" style={{ fontSize: labelSize, lineHeight: 1.3 }}>
        {stat.label}
      </span>
      <span
        className="font-display font-medium text-slate-900"
        style={{ fontSize: valueSize, lineHeight: 1.1, letterSpacing: '-0.01em', marginTop: '0.15em' }}
      >
        {stat.value}
      </span>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════ */
export function TeamGridShowcase({ images, stats }: { images: (ImageValue | null)[]; stats: Settings['stats'] }) {
  const { tiles, mobile } = buildLayout(images, stats);
  return (
    <>
      {/* ━━━━━━━━━━━━━━━━  DESKTOP  (lg and above)  ━━━━━━━━━━━━━━━━━━━━━━━ */}
      <div className="hidden w-full px-4 lg:block">
        <div
          className="relative w-full"
          style={{ aspectRatio: `${DESIGN_W} / ${DESIGN_H}`, containerType: 'inline-size' }}
        >
          {tiles.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.9, delay: 0.15 + t.col * 0.07, ease: [0.22, 1, 0.36, 1] }}
              className="group absolute overflow-hidden"
              style={{
                left: pctX(t.x),
                top: pctY(t.y),
                width: pctX(t.w),
                height: pctY(t.h),
                borderRadius: radius(t.corner, cqw(t.r)),
              }}
            >
              {t.kind === 'photo' ? (
                <PhotoFill photo={t.photo} sizes={`${Math.ceil((t.w / DESIGN_W) * 100)}vw`} />
              ) : (
                <StatFill
                  stat={t.stat}
                  labelSize={`clamp(12px, ${cqw(18)}, 22px)`}
                  valueSize={`clamp(28px, ${cqw(52)}, 64px)`}
                />
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* ━━━━━━━━━━━━━━━━  TABLET / MOBILE  (<lg)  ━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="grid w-full grid-cols-2 gap-3 px-4 pb-12 sm:grid-cols-3 lg:hidden"
      >
        {mobile.map((t, i) => (
          <div
            key={i}
            className={`group relative overflow-hidden ${t.h} ${i === 8 ? 'col-span-2 sm:col-span-1' : ''}`}
            style={{ borderRadius: radius(t.corner, '4rem') }}
          >
            {t.type === 'photo' && t.photo ? (
              <PhotoFill photo={t.photo} sizes={i === 8 ? '(min-width: 640px) 33vw, 100vw' : '(min-width: 640px) 33vw, 50vw'} />
            ) : t.stat ? (
              <StatFill stat={t.stat} labelSize="14px" valueSize="2.25rem" />
            ) : null}
          </div>
        ))}
      </motion.div>
    </>
  );
}
