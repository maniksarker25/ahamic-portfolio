import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySession } from './lib/auth/token';

/**
 * First line of defence for the admin dashboard: requests without a valid, unexpired
 * session token never reach a dashboard page. This is a fast signature check only —
 * every dashboard page and every admin Server Action also calls requireAdmin(), which
 * re-checks the database (deactivated admins, revoked tokens). Never rely on this alone.
 */
/** Pages reachable without a session: sign-in, and the one-time-link password pages. */
const PUBLIC_PATHS = new Set(['/admin-dashboard/login', '/admin-dashboard/forgot-password', '/admin-dashboard/set-password']);

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.has(pathname);
  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);

  let response: NextResponse;
  if (!session && !isPublic) {
    const url = new URL('/admin-dashboard/login', request.url);
    if (pathname !== '/admin-dashboard') url.searchParams.set('next', pathname + search);
    response = NextResponse.redirect(url);
    // A stale/invalid cookie is cleared so it isn't sent again.
    if (request.cookies.has(SESSION_COOKIE)) response.cookies.delete(SESSION_COOKIE);
  } else {
    // (Signed-in admins visiting /login are redirected by the login page itself, after a
    // database check — doing it here could loop for a deactivated admin with a valid token.)
    response = NextResponse.next();
  }

  // The dashboard is private: never indexed, never cached by browsers or CDNs, never framed.
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('X-Frame-Options', 'DENY');
  // Set-password links carry a secret token in the URL: never leak it to another site.
  response.headers.set('Referrer-Policy', 'no-referrer');
  return response;
}

export const config = {
  matcher: ['/admin-dashboard', '/admin-dashboard/:path*']
};
