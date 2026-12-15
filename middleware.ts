import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, verifySessionToken } from '@/lib/auth-token';

const PRIVATE_PAGE_PREFIXES = [
  '/dashboard',
  '/my-day',
  '/my-work',
  '/stories',
  '/stages',
  '/quick-tasks',
  '/releases',
  '/environments',
  '/calendar',
  '/timeline',
  '/reminders',
  '/reports',
  '/templates',
  '/people',
  '/teams',
  '/settings',
];

const AUTH_PAGES = ['/login', '/signup'];

function isPrivatePage(pathname: string): boolean {
  return PRIVATE_PAGE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Always allow public auth endpoints
  if (pathname.startsWith('/api/auth/')) {
    return NextResponse.next();
  }

  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  // Protect all private API routes
  if (pathname.startsWith('/api/')) {
    if (!session) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  // Protect all private application routes
  if (isPrivatePage(pathname) && !session) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect already-authenticated users away from login/signup
  if (AUTH_PAGES.includes(pathname) && session) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg|manifest.webmanifest).*)'],
};
