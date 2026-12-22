import 'server-only';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { ObjectId, type WithId } from 'mongodb';
import bcrypt from 'bcryptjs';
import { getCollectionHandle, SYSTEM } from './mongo';
import { SESSION_COOKIE, sessionCookieOptions, signSession, verifySession } from '../auth/token';

export type AdminDoc = {
  email: string;
  name: string;
  /** Empty until an invited admin sets their password from the emailed link. */
  passwordHash: string;
  role: 'owner' | 'admin';
  invitedAt?: Date;
  invitedBy?: string;
  tokenVersion: number;
  active: boolean;
  createdAt: Date;
  lastLoginAt?: Date;
};

export type CurrentAdmin = { id: string; email: string; name: string; role: 'owner' | 'admin' };

const BCRYPT_COST = 12;
/** Compared against when the email is unknown, so response time doesn't reveal which emails exist. */
let dummyHash: Promise<string> | null = null;

export const PASSWORD_MIN = 10;

export function hashPassword(password: string) {
  return bcrypt.hash(password, BCRYPT_COST);
}

/**
 * An empty or missing hash (unknown email, or an invited admin who hasn't set a password
 * yet) never matches — but bcrypt still runs against a dummy hash, so timing is the same.
 */
export async function verifyPassword(password: string, hash: string | undefined) {
  const ok = await bcrypt.compare(password, hash || await (dummyHash ??= bcrypt.hash('not-a-real-password', BCRYPT_COST)));
  return Boolean(hash) && ok;
}

export async function admins() {
  return getCollectionHandle<AdminDoc>(SYSTEM.admins);
}

/**
 * The signed-in admin for this request, or null. Verifies the JWT *and* re-checks the
 * database, so a deactivated admin or a revoked token (tokenVersion bumped) is rejected
 * immediately — not only when the 8-hour token expires. Cached per request.
 */
export const getCurrentAdmin = cache(async (): Promise<CurrentAdmin | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const claims = await verifySession(token);
  if (!claims || !ObjectId.isValid(claims.sub)) return null;

  const admin = await (await admins()).findOne(
    { _id: new ObjectId(claims.sub) },
    { projection: { email: 1, name: 1, role: 1, tokenVersion: 1, active: 1 } }
  );
  if (!admin || !admin.active || admin.tokenVersion !== claims.tv) return null;
  return { id: admin._id.toHexString(), email: admin.email, name: admin.name, role: admin.role };
});

/** Use at the top of every admin page and every admin Server Action. */
export async function requireAdmin(): Promise<CurrentAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect('/admin-dashboard/login');
  return admin;
}

export async function requireOwner(): Promise<CurrentAdmin> {
  const admin = await requireAdmin();
  if (admin.role !== 'owner') redirect('/admin-dashboard?error=forbidden');
  return admin;
}

export async function startSession(admin: Pick<WithId<AdminDoc>, '_id' | 'tokenVersion' | 'role'>) {
  const token = await signSession({ sub: admin._id.toHexString(), tv: admin.tokenVersion, role: admin.role });
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
}

export async function endSession() {
  (await cookies()).delete({ name: SESSION_COOKIE, path: '/' });
}

/** Best-effort client IP for rate limiting (set by Vercel / most proxies). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip')?.trim() || 'unknown';
}
