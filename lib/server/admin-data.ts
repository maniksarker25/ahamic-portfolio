import 'server-only';
import { getDb, SYSTEM, SETTINGS_ID } from './mongo';
import { serialize, toObjectId } from './serialize';
import { withDefaults } from '../content/defaults';
import { getCollection, SETTINGS_FIELDS, type CollectionConfig } from '../content/registry';

/** Data access for the dashboard: includes unpublished items. Callers must have run requireAdmin(). */

export async function listDocuments(config: CollectionConfig) {
  const docs = await (await getDb()).collection(config.key)
    .find({})
    .sort({ order: 1, createdAt: 1 })
    .limit(1000)
    .toArray();
  return docs.map((d) => serialize<Record<string, unknown> & { id: string }>(d));
}

export async function getDocument(collection: string, id: string) {
  const config = getCollection(collection);
  const objectId = toObjectId(id);
  if (!config || !objectId) return null;
  const doc = await (await getDb()).collection(collection).findOne({ _id: objectId });
  return doc ? withDefaults<Record<string, unknown> & { id: string }>(config.fields, serialize(doc)) : null;
}

export async function getSettingsForEdit() {
  const doc = await (await getDb()).collection(SYSTEM.settings).findOne({ _id: SETTINGS_ID as never });
  const values = withDefaults<Record<string, unknown>>(SETTINGS_FIELDS, doc ? serialize(doc) : {});
  delete values.id;
  delete values.updatedAt;
  return values;
}

/** Strips server-only fields before handing a document to the client form. */
export function formValues(doc: Record<string, unknown>) {
  const rest = { ...doc };
  delete rest.id;
  delete rest.createdAt;
  delete rest.updatedAt;
  return rest;
}

/** Turns any field value into short text for the list view. */
export function display(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value)) return `${value.length} items`;
  if (typeof value === 'object') return 'url' in value ? 'Image' : '—';
  return String(value).slice(0, 60);
}
