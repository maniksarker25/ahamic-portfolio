import { SignJWT, jwtVerify } from 'jose';
import { jwtSecret, isProduction } from '../server/env';

/**
 * Admin session token (JWT, HS256). Kept free of database code so proxy.ts can
 * verify it cheaply on every dashboard request. The DB check (is the admin still
 * active, has the token been revoked?) happens in lib/server/session.ts.
 */

export const SESSION_COOKIE = isProduction ? '__Host-ahamic_admin' : 'ahamic_admin';
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

const ISSUER = 'ahamic-website';
const AUDIENCE = 'ahamic-admin-dashboard';

export type SessionClaims = {
  /** Admin id */
  sub: string;
  /** Token version: bumped on password change / logout-everywhere to revoke old tokens. */
  tv: number;
  role: 'owner' | 'admin';
};

export async function signSession(claims: SessionClaims): Promise<string> {
  return new SignJWT({ tv: claims.tv, role: claims.role })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(claims.sub)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(jwtSecret());
}

/** Returns the claims, or null for a missing, expired, tampered or malformed token. */
export async function verifySession(token: string | undefined): Promise<SessionClaims | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, jwtSecret(), {
      issuer: ISSUER,
      audience: AUDIENCE,
      algorithms: ['HS256']
    });
    if (typeof payload.sub !== 'string' || typeof payload.tv !== 'number') return null;
    if (payload.role !== 'owner' && payload.role !== 'admin') return null;
    return { sub: payload.sub, tv: payload.tv, role: payload.role };
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'strict' as const,
  path: '/',
  maxAge: SESSION_TTL_SECONDS
};
