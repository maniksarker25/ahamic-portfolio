/**
 * Emergency password reset when nobody can sign in:
 *
 *   ADMIN_PASSWORD='new-strong-password1' npm run admin:reset -- owner@example.com
 *
 * Sets the password, re-activates the account and signs it out everywhere.
 * Requires direct database access, so only someone with the server credentials can use it.
 */
import bcrypt from 'bcryptjs';
import { getDb, closeMongo, SYSTEM } from '../lib/server/mongo';

for (const file of ['.env.local', '.env']) {
  try {
    process.loadEnvFile(file);
  } catch {
    // file not present — fine
  }
}

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (!email) throw new Error('Usage: ADMIN_PASSWORD=... npm run admin:reset -- <email>');
  if (password.length < 10 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    throw new Error('ADMIN_PASSWORD must be at least 10 characters and contain letters and numbers.');
  }

  const db = await getDb();
  const res = await db.collection(SYSTEM.admins).updateOne(
    { email },
    { $set: { passwordHash: await bcrypt.hash(password, 12), active: true }, $inc: { tokenVersion: 1 } }
  );
  if (!res.matchedCount) throw new Error(`No admin with email ${email}.`);
  await db.collection(SYSTEM.rateLimits).deleteMany({ key: `login:account:${email}` });
  console.log(`✓ Password reset for ${email}. All their sessions were signed out.`);
}

main()
  .catch((err) => {
    console.error(`✗ ${err instanceof Error ? err.message : err}`);
    process.exitCode = 1;
  })
  .finally(() => closeMongo());
