import type { Field, SubField } from './registry';

/** Empty value for a field — used for new documents in the admin and to fill gaps in stored ones. */
export function emptyValue(f: Field | SubField): unknown {
  switch (f.type) {
    case 'boolean': return false;
    case 'number':
    case 'image': return null;
    case 'stringList':
    case 'objectList':
    case 'tags': return [];
    case 'icon': return 'Code';
    case 'select': return f.required && 'options' in f && f.options?.length ? f.options[0] : '';
    default: return '';
  }
}

export function emptyItem(fields: SubField[]): Record<string, unknown> {
  return Object.fromEntries(fields.map((s) => [s.name, emptyValue(s)]));
}

/** Returns a copy of `doc` with every declared field present (missing ones set to their empty value). */
export function withDefaults<T>(fields: Field[], doc: Record<string, unknown>): T {
  const out: Record<string, unknown> = { ...doc };
  for (const f of fields) {
    if (out[f.name] === undefined || (out[f.name] === null && f.type !== 'image' && f.type !== 'number')) {
      out[f.name] = emptyValue(f);
    }
  }
  return out as T;
}
