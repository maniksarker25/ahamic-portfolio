import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import type { ObjectId } from 'mongodb';
import { getCollectionHandle, SYSTEM } from './mongo';
import { admins } from './session';
import { SITE_URL } from '../seo';

/**
 * One-time links for setting an admin password (invites and password resets).
 *
 * - The raw token only ever exists in the emailed link; the database stores its SHA-256,
 *   so a leaked database (or backup) can't be used to take over an account.
 * - A token is single-use: it is deleted atomically when redeemed.
 * - Issuing a new link for an admin invalidates any earlier one.
 * - Expired tokens are removed by a TTL index (see mongo.ts) and rejected before that.
 */

export type TokenPurpose = 'invite' | 'reset';

type TokenDoc = { tokenHash: string; adminId: ObjectId; purpose: TokenPurpose; expiresAt: Date; createdAt: Date };

export const TOKEN_TTL: Record<TokenPurpose, number> = {
  invite: 48 * 60 * 60, // 48 hours
  reset: 60 * 60 // 1 hour
};

const hash = (raw: string) => createHash('sha256').update(raw).digest('hex');
const isWellFormed = (raw: unknown): raw is string => typeof raw === 'string' && /^[A-Za-z0-9_-]{43}$/.test(raw);

async function tokens() {
  return getCollectionHandle<TokenDoc>(SYSTEM.adminTokens);
}

export const DASHBOARD_URL = `${SITE_URL}/admin-dashboard`;

/** Absolute link for the email. Built from the configured site URL, never the request's Host header. */
export function setPasswordUrl(raw: string) {
  return `${DASHBOARD_URL}/set-password?token=${raw}`;
}

export async function issueAdminToken(adminId: ObjectId, purpose: TokenPurpose) {
  const raw = randomBytes(32).toString('base64url'); // 256 bits → 43 chars
  const col = await tokens();
  await col.deleteMany({ adminId });
  const now = new Date();
  await col.insertOne({ tokenHash: hash(raw), adminId, purpose, createdAt: now, expiresAt: new Date(now.getTime() + TOKEN_TTL[purpose] * 1000) });
  return raw;
}

export async function revokeAdminTokens(adminId: ObjectId) {
  await (await tokens()).deleteMany({ adminId });
}

/** Looks a token up without using it (to render the set-password page). */
export async function peekAdminToken(raw: unknown) {
  if (!isWellFormed(raw)) return null;
  const token = await (await tokens()).findOne({ tokenHash: hash(raw), expiresAt: { $gt: new Date() } });
  if (!token) return null;
  const admin = await (await admins()).findOne({ _id: token.adminId, active: true }, { projection: { email: 1, name: 1 } });
  return admin ? { purpose: token.purpose, email: admin.email, name: admin.name } : null;
}

/** Redeems a token exactly once. Returns the admin id it was issued for, or null. */
export async function consumeAdminToken(raw: unknown) {
  if (!isWellFormed(raw)) return null;
  const token = await (await tokens()).findOneAndDelete({ tokenHash: hash(raw), expiresAt: { $gt: new Date() } });
  return token ? { adminId: token.adminId, purpose: token.purpose } : null;
}
