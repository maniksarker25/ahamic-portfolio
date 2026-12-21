/**
 * Sets up a fresh database:  npm run seed
 *
 *  1. Creates indexes.
 *  2. Fills every *empty* content collection with the starting content (scripts/seed-data.ts).
 *     Collections that already have documents are never touched, so this is safe to re-run.
 *  3. Creates the first owner admin from ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_NAME
 *     if no admin exists yet.
 *
 * Reads .env.local (then .env) for MONGODB_URI etc.
 */
import bcrypt from 'bcryptjs';
import { getDb, closeMongo, SYSTEM, SETTINGS_ID } from '../lib/server/mongo';
import * as data from './seed-data';

for (const file of ['.env.local', '.env']) {
  try {
    process.loadEnvFile(file);
  } catch {
    // file not present — fine
  }
}

const CONTENT: Record<string, Record<string, unknown>[]> = {
  services: data.SERVICES,
  projects: data.PROJECTS,
  team: data.TEAM,
  pricing: data.PRICING,
  testimonials: data.TESTIMONIALS,
  faqs: data.FAQS,
  blog: data.BLOG,
  jobs: data.JOBS,
  clients: data.CLIENTS,
  countries: data.COUNTRIES,
  legal: data.LEGAL
};

async function main() {
  const db = await getDb(); // also creates indexes
  const now = new Date();

  for (const [name, docs] of Object.entries(CONTENT)) {
    const col = db.collection(name);
    if (await col.estimatedDocumentCount() > 0) {
      console.log(`- ${name}: already has content, skipped`);
      continue;
    }
    if (!docs.length) {
      console.log(`- ${name}: nothing to seed`);
      continue;
    }
    await col.insertMany(docs.map((d, order) => ({ ...d, published: d.published ?? true, order, createdAt: now, updatedAt: now })));
    const hidden = docs.filter((d) => d.published === false).length;
    console.log(`✓ ${name}: ${docs.length} added${hidden ? ` (${hidden} unpublished — review in the dashboard)` : ''}`);
  }

  const settings = db.collection(SYSTEM.settings);
  if (await settings.findOne({ _id: SETTINGS_ID as never })) {
    console.log('- settings: already set, skipped');
  } else {
    await settings.insertOne({ _id: SETTINGS_ID as never, ...data.SETTINGS, updatedAt: now });
    console.log('✓ settings: added');
  }

  const admins = db.collection(SYSTEM.admins);
  if (await admins.countDocuments() > 0) {
    console.log('- admins: at least one admin exists, skipped');
  } else {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD ?? '';
    const name = process.env.ADMIN_NAME?.trim() || 'Owner';
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('No admin exists yet. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local, then run `npm run seed` again.');
    }
    if (password.length < 10 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      throw new Error('ADMIN_PASSWORD must be at least 10 characters and contain letters and numbers.');
    }
    await admins.insertOne({
      email, name, role: 'owner', active: true, tokenVersion: 0,
      passwordHash: await bcrypt.hash(password, 12),
      createdAt: now
    });
    console.log(`✓ admins: owner ${email} created. Remove ADMIN_PASSWORD from .env.local now.`);
  }
}

main()
  .then(() => console.log('\nDone.'))
  .catch((err) => {
    console.error(`\n✗ ${err instanceof Error ? err.message : err}`);
    process.exitCode = 1;
  })
  .finally(() => closeMongo());
