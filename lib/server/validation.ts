import { z } from 'zod';
import type { Field, SubField } from '../content/registry';
import { ICON_NAMES } from '../content/icons';
import { cloudinaryEnv } from './env';

/**
 * Builds a Zod schema from registry fields. Every write from the admin goes through
 * this, so the database only ever contains declared fields with checked types:
 * unknown keys are stripped, strings are trimmed and length-capped, URLs are limited
 * to safe schemes, and image URLs must point at our Cloudinary account (or /public).
 */

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LOCAL_PATH_RE = /^\/(?!\/)[\w\-./%]*$/;
const PUBLIC_ID_RE = /^[\w\-/.]{1,300}$/;

function isSafeUrl(value: string): boolean {
  if (value === '') return true;
  if (LOCAL_PATH_RE.test(value) || value.startsWith('#')) return true;
  if (/^(mailto:|tel:)[^\s<>"']+$/i.test(value)) return true;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

function isAllowedImageUrl(value: string): boolean {
  if (LOCAL_PATH_RE.test(value)) return true;
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:' || u.hostname !== 'res.cloudinary.com') return false;
    const cloud = cloudinaryEnv()?.cloudName;
    return !cloud || u.pathname.startsWith(`/${cloud}/`);
  } catch {
    return false;
  }
}

const text = (max: number, required?: boolean) => {
  const base = z.string().trim().max(max, `Must be ${max} characters or fewer.`);
  return required ? base.min(1, 'Required.') : base.default('');
};

const url = (required?: boolean) => {
  const base = z.string().trim().max(2000).refine(isSafeUrl, 'Enter a full https:// link or a path starting with /.');
  return required ? base.min(1, 'Required.') : base.default('');
};

export const imageSchema = z.object({
  url: z.string().trim().max(2000).refine(isAllowedImageUrl, 'Image must be uploaded through the dashboard.'),
  width: z.number().int().positive().max(20000),
  height: z.number().int().positive().max(20000),
  alt: z.string().trim().max(300).default(''),
  publicId: z.string().regex(PUBLIC_ID_RE).optional()
});

const image = (required?: boolean) =>
  required ? imageSchema.nullable().refine((v) => v !== null, 'Please upload an image.') : imageSchema.nullable().default(null);

const number = (opts: { min?: number; max?: number; integer?: boolean; required?: boolean }) => {
  let n = z.number({ error: 'Enter a number.' }).finite();
  if (opts.integer) n = n.int('Must be a whole number.');
  if (opts.min !== undefined) n = n.min(opts.min, `Must be at least ${opts.min}.`);
  if (opts.max !== undefined) n = n.max(opts.max, `Must be at most ${opts.max}.`);
  return opts.required ? n : n.nullable().default(null);
};

function subFieldSchema(f: SubField): z.ZodType {
  switch (f.type) {
    case 'text': return text(f.max ?? 200, f.required);
    case 'textarea': return text(f.max ?? 2000, f.required);
    case 'url': return url(f.required);
    case 'number': return number({ required: f.required, max: f.max });
    case 'boolean': return z.boolean().default(false);
    case 'select': return selectSchema(f.options ?? [], f.required);
    case 'image': return image(f.required);
    case 'tags': {
      const list = z.array(z.string().trim().min(1).max(60)).max(40);
      return f.required ? list.min(1, 'Add at least one.') : list.default([]);
    }
  }
}

function selectSchema(options: readonly string[], required?: boolean) {
  const values = [...options] as [string, ...string[]];
  return required ? z.enum(values, { error: 'Choose an option.' }) : z.union([z.enum(values), z.literal('')]).default('');
}

export function fieldSchema(f: Field): z.ZodType {
  switch (f.type) {
    case 'text': return text(f.max ?? 300, f.required);
    case 'textarea': return text(f.max ?? 3000, f.required);
    case 'markdown': return text(f.max ?? 100_000, f.required);
    case 'url': return url(f.required);
    case 'email': {
      const e = z.string().trim().toLowerCase().max(200);
      return f.required ? e.pipe(z.email('Enter a valid email.')) : z.union([z.literal(''), e.pipe(z.email('Enter a valid email.'))]).default('');
    }
    case 'tel': {
      const t = z.string().trim().max(f.max ?? 20).regex(/^\+?[0-9 ()-]*$/, 'Digits only, optionally starting with +.');
      return f.required ? t.min(1, 'Required.') : t.default('');
    }
    case 'slug': return z.string().trim().toLowerCase().min(1, 'Required.').max(100).regex(SLUG_RE, 'Use lowercase letters, numbers and hyphens.');
    case 'number': return number(f);
    case 'boolean': return z.boolean().default(false);
    case 'select': return selectSchema(f.options, f.required);
    case 'icon': return z.enum(ICON_NAMES as [string, ...string[]], { error: 'Choose an icon.' });
    case 'color': return z.union([z.literal(''), z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex colour like #cfe9fb.')]).default('');
    case 'date': {
      const d = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a date.');
      return f.required ? d : z.union([z.literal(''), d]).default('');
    }
    case 'image': return image(f.required);
    case 'stringList': return z.array(z.string().trim().min(1).max(300)).max(f.max ?? 50).default([]);
    case 'objectList': {
      const shape = Object.fromEntries(f.fields.map((s) => [s.name, subFieldSchema(s)]));
      return z.array(z.object(shape)).max(f.max ?? 50, `At most ${f.max ?? 50} items.`).default([]);
    }
  }
}

export function buildSchema(fields: Field[], withMeta: boolean) {
  const shape: Record<string, z.ZodType> = Object.fromEntries(fields.map((f) => [f.name, fieldSchema(f)]));
  if (withMeta) {
    shape.published = z.boolean().default(true);
    shape.order = z.number().int().min(-100000).max(100000).default(0);
  }
  return z.object(shape);
}

export type FieldErrors = Record<string, string>;

/** Flattens Zod issues into `{ "features.0.title": "Required." }`. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join('.') || '_';
    out[key] ??= issue.message;
  }
  return out;
}

/** Collects Cloudinary public_ids anywhere inside a document (for cleaning up replaced images). */
export function collectPublicIds(value: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(value)) value.forEach((v) => collectPublicIds(v, out));
  else if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (typeof obj.publicId === 'string' && typeof obj.url === 'string') out.add(obj.publicId);
    for (const v of Object.values(obj)) collectPublicIds(v, out);
  }
  return out;
}
