'use server';

import { getDb, SYSTEM, SETTINGS_ID } from '@/lib/server/mongo';
import { requireAdmin } from '@/lib/server/session';
import { buildSchema, collectPublicIds, toFieldErrors, type FieldErrors } from '@/lib/server/validation';
import { toObjectId } from '@/lib/server/serialize';
import { destroy, signUpload, type UploadSignature } from '@/lib/server/cloudinary';
import { hit } from '@/lib/server/rate-limit';
import { logActivity, revalidateSite } from '@/lib/server/activity';
import { getCollection, isCollectionKey, SETTINGS_FIELDS } from '@/lib/content/registry';

export type SaveResult =
  | { ok: true; id: string }
  | { ok: false; message: string; errors?: FieldErrors };

const NOT_FOUND: SaveResult = { ok: false, message: 'That item no longer exists. It may have been deleted.' };

/** Removes Cloudinary images that were in `before` but are no longer referenced in `after`. */
async function cleanupImages(before: unknown, after: unknown) {
  const kept = collectPublicIds(after);
  const removed = [...collectPublicIds(before)].filter((id) => !kept.has(id));
  if (removed.length) await destroy(removed);
}

/** Create (id = null) or update a document in a content collection. */
export async function saveDocument(collection: string, id: string | null, input: unknown): Promise<SaveResult> {
  const admin = await requireAdmin();
  if (!isCollectionKey(collection)) return { ok: false, message: 'Unknown collection.' };
  const config = getCollection(collection)!;

  const parsed = buildSchema(config.fields, true).safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Please fix the highlighted fields.', errors: toFieldErrors(parsed.error) };
  }
  const data = parsed.data as Record<string, unknown>;
  const db = await getDb();
  const col = db.collection(collection);
  const objectId = id ? toObjectId(id) : null;
  if (id && !objectId) return NOT_FOUND;

  if (config.slugField) {
    const slug = data[config.slugField];
    const clash = await col.findOne({ [config.slugField]: slug, ...(objectId ? { _id: { $ne: objectId } } : {}) }, { projection: { _id: 1 } });
    if (clash) return { ok: false, message: 'Please fix the highlighted fields.', errors: { [config.slugField]: 'Another item already uses this slug.' } };
  }

  const now = new Date();
  if (objectId) {
    const before = await col.findOneAndUpdate({ _id: objectId }, { $set: { ...data, updatedAt: now } }, { returnDocument: 'before' });
    if (!before) return NOT_FOUND;
    await cleanupImages(before, data);
    await logActivity(admin, `${collection}.update`, String(data[config.titleField] ?? id));
  } else {
    if (!data.order) {
      const last = await col.find({}, { projection: { order: 1 } }).sort({ order: -1 }).limit(1).next();
      data.order = (typeof last?.order === 'number' ? last.order : -1) + 1;
    }
    const res = await col.insertOne({ ...data, createdAt: now, updatedAt: now });
    id = res.insertedId.toHexString();
    await logActivity(admin, `${collection}.create`, String(data[config.titleField] ?? id));
  }

  revalidateSite();
  return { ok: true, id: id! };
}

export async function deleteDocument(collection: string, id: string): Promise<SaveResult> {
  const admin = await requireAdmin();
  const objectId = toObjectId(id);
  if (!isCollectionKey(collection) || !objectId) return NOT_FOUND;
  const config = getCollection(collection)!;

  const doc = await (await getDb()).collection(collection).findOneAndDelete({ _id: objectId });
  if (!doc) return NOT_FOUND;
  await destroy(collectPublicIds(doc));
  await logActivity(admin, `${collection}.delete`, String(doc[config.titleField] ?? id));
  revalidateSite();
  return { ok: true, id };
}

export async function setPublished(collection: string, id: string, published: boolean): Promise<SaveResult> {
  const admin = await requireAdmin();
  const objectId = toObjectId(id);
  if (!isCollectionKey(collection) || !objectId || typeof published !== 'boolean') return NOT_FOUND;

  const res = await (await getDb()).collection(collection).updateOne({ _id: objectId }, { $set: { published, updatedAt: new Date() } });
  if (!res.matchedCount) return NOT_FOUND;
  await logActivity(admin, `${collection}.${published ? 'publish' : 'unpublish'}`, id);
  revalidateSite();
  return { ok: true, id };
}

/** Moves a document one place up or down. Re-numbers the collection so orders stay dense (0, 1, 2…). */
export async function moveDocument(collection: string, id: string, direction: 'up' | 'down'): Promise<SaveResult> {
  await requireAdmin();
  if (!isCollectionKey(collection) || !toObjectId(id) || (direction !== 'up' && direction !== 'down')) return NOT_FOUND;

  const col = (await getDb()).collection(collection);
  const docs = await col.find({}, { projection: { _id: 1 } }).sort({ order: 1, createdAt: 1 }).toArray();
  const ids = docs.map((d) => d._id.toHexString());
  const from = ids.indexOf(id);
  if (from === -1) return NOT_FOUND;
  const to = direction === 'up' ? from - 1 : from + 1;
  if (to < 0 || to >= ids.length) return { ok: true, id };

  [docs[from], docs[to]] = [docs[to], docs[from]];
  await col.bulkWrite(docs.map((d, order) => ({ updateOne: { filter: { _id: d._id }, update: { $set: { order } } } })));
  revalidateSite();
  return { ok: true, id };
}

export async function saveSettings(input: unknown): Promise<SaveResult> {
  const admin = await requireAdmin();
  const parsed = buildSchema(SETTINGS_FIELDS, false).safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: 'Please fix the highlighted fields.', errors: toFieldErrors(parsed.error) };
  }
  const col = (await getDb()).collection(SYSTEM.settings);
  const before = await col.findOneAndUpdate(
    { _id: SETTINGS_ID as never },
    { $set: { ...parsed.data, updatedAt: new Date() } },
    { upsert: true, returnDocument: 'before' }
  );
  await cleanupImages(before, parsed.data);
  await logActivity(admin, 'settings.update');
  revalidateSite();
  return { ok: true, id: SETTINGS_ID };
}

/** Signed parameters for a direct browser → Cloudinary upload. */
export async function getUploadSignature(folder: string): Promise<{ ok: true; signature: UploadSignature } | { ok: false; message: string }> {
  const admin = await requireAdmin();
  if (folder !== 'settings' && !isCollectionKey(folder)) return { ok: false, message: 'Invalid upload folder.' };

  const limit = await hit(`upload:${admin.id}`, 120, 60 * 60);
  if (!limit.ok) return { ok: false, message: 'Upload limit reached. Please try again later.' };

  const signature = signUpload(folder);
  if (!signature) return { ok: false, message: 'Image uploads are not configured. Add the CLOUDINARY_* variables to the server environment.' };
  return { ok: true, signature };
}
