import { MongoClient, type Db, type Document } from 'mongodb';
import { mongoEnv } from './env';
import { COLLECTIONS } from '../content/registry';

/**
 * One MongoClient per server process. In development the module is re-evaluated on
 * every hot reload, so the client is kept on globalThis to avoid leaking connections.
 * (No 'server-only' import here: the seed script uses this module from Node.)
 */
type MongoCache = { client: MongoClient | null; promise: Promise<MongoClient> | null; indexes: Promise<void> | null };

const g = globalThis as typeof globalThis & { __mongo?: MongoCache };
const cache: MongoCache = g.__mongo ??= { client: null, promise: null, indexes: null };

async function connect(): Promise<MongoClient> {
  if (cache.client) return cache.client;
  if (!cache.promise) {
    const { uri } = mongoEnv();
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10_000,
      appName: 'ahamic-website'
    });
    cache.promise = client.connect().then((c) => {
      cache.client = c;
      return c;
    }).catch((err) => {
      cache.promise = null; // let the next request retry
      throw err;
    });
  }
  return cache.promise;
}

export async function getDb(): Promise<Db> {
  const client = await connect();
  const db = client.db(mongoEnv().dbName);
  cache.indexes ??= ensureIndexes(db).catch((err) => {
    cache.indexes = null;
    console.error('[mongo] Failed to create indexes', err);
  });
  await cache.indexes;
  return db;
}

export async function getCollectionHandle<T extends Document = Document>(name: string) {
  return (await getDb()).collection<T>(name);
}

/** Internal (non-content) collections. */
export const SYSTEM = {
  settings: 'settings',
  admins: 'admins',
  leads: 'leads',
  rateLimits: 'rate_limits',
  activity: 'activity',
  adminTokens: 'admin_tokens'
} as const;

export const SETTINGS_ID = 'site';

async function ensureIndexes(db: Db) {
  const tasks: Promise<unknown>[] = [];
  for (const c of COLLECTIONS) {
    tasks.push(db.collection(c.key).createIndex({ published: 1, order: 1 }));
    if ('slugField' in c && c.slugField) {
      tasks.push(db.collection(c.key).createIndex({ [c.slugField]: 1 }, { unique: true }));
    }
  }
  tasks.push(
    db.collection(SYSTEM.admins).createIndex({ email: 1 }, { unique: true }),
    db.collection(SYSTEM.leads).createIndex({ createdAt: -1 }),
    db.collection(SYSTEM.leads).createIndex({ status: 1, createdAt: -1 }),
    db.collection(SYSTEM.rateLimits).createIndex({ key: 1 }, { unique: true }),
    db.collection(SYSTEM.rateLimits).createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    // One-time invite / password-reset links: looked up by hash, removed once expired.
    db.collection(SYSTEM.adminTokens).createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection(SYSTEM.adminTokens).createIndex({ adminId: 1 }),
    db.collection(SYSTEM.adminTokens).createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    // Activity log keeps 180 days.
    db.collection(SYSTEM.activity).createIndex({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 180 })
  );
  await Promise.all(tasks);
}

export async function closeMongo() {
  await cache.client?.close();
  cache.client = null;
  cache.promise = null;
  cache.indexes = null;
}
