import 'server-only';
import { getCollectionHandle, SYSTEM } from './mongo';

type Bucket = { key: string; count: number; expiresAt: Date };

/**
 * Fixed-window rate limiter stored in MongoDB, so it holds across serverless
 * instances. Expired windows are removed by a TTL index (see mongo.ts).
 *
 * Returns whether the call is allowed and how many seconds until the window resets.
 */
export async function hit(key: string, limit: number, windowSeconds: number): Promise<{ ok: boolean; retryAfter: number }> {
  const col = await getCollectionHandle<Bucket>(SYSTEM.rateLimits);
  const now = new Date();

  // Start a fresh window if the old one expired (TTL cleanup runs only once a minute).
  await col.deleteOne({ key, expiresAt: { $lte: now } });
  const update = () => col.findOneAndUpdate(
    { key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(now.getTime() + windowSeconds * 1000) } },
    { upsert: true, returnDocument: 'after' }
  );
  let bucket: Bucket | null;
  try {
    bucket = await update();
  } catch (err) {
    // Two concurrent upserts can race on the unique key; the retry finds the existing doc.
    if ((err as { code?: number }).code !== 11000) throw err;
    bucket = await update();
  }

  const count = bucket?.count ?? 1;
  const retryAfter = bucket ? Math.max(1, Math.ceil((bucket.expiresAt.getTime() - now.getTime()) / 1000)) : windowSeconds;
  return { ok: count <= limit, retryAfter };
}

/** Peek without counting (used to block a login before checking the password). */
export async function isLimited(key: string, limit: number): Promise<boolean> {
  const col = await getCollectionHandle<Bucket>(SYSTEM.rateLimits);
  const bucket = await col.findOne({ key, expiresAt: { $gt: new Date() } });
  return (bucket?.count ?? 0) >= limit;
}

export async function reset(key: string) {
  const col = await getCollectionHandle<Bucket>(SYSTEM.rateLimits);
  await col.deleteOne({ key });
}
