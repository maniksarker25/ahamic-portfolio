import { ObjectId } from 'mongodb';

/**
 * Turns a MongoDB document into plain JSON-safe data for React (Server → Client
 * props must be serialisable): `_id` becomes `id`, ObjectIds and Dates become strings.
 */
export function serialize<T>(doc: Record<string, unknown>): T {
  const { _id, ...rest } = doc;
  return { id: String(_id), ...convert(rest) as object } as T;
}

function convert(value: unknown): unknown {
  if (value instanceof Date) return value.toISOString();
  if (value instanceof ObjectId) return value.toHexString();
  if (Array.isArray(value)) return value.map(convert);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, convert(v)]));
  }
  return value;
}

export function toObjectId(id: string): ObjectId | null {
  return /^[a-f0-9]{24}$/i.test(id) ? new ObjectId(id) : null;
}
