import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/login', '/forgot-password', '/callback', '/'];
const ROLE_HOME: Record<string, string> = {
  doctor: '/doctor/dashboard',
  patient: '/patient/dashboard',
  admin: '/admin/dashboard',
  h_admin: '/h-admin/dashboard',
};

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip Next.js internals and static files
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/sounds') ||
    pathname === '/components' ||
    pathname === '/components-demo'
  ) {
    return NextResponse.next();
  }

  const tokenCookie = request.cookies.get('auth-token');
  const roleCookie = request.cookies.get('auth-role');
  const isAuthenticated = !!tokenCookie?.value;
  const role = roleCookie?.value;

  const isPublicPath = PUBLIC_PATHS.some((p) =>
    p === '/' ? pathname === '/' : pathname.startsWith(p)
  );

  // Unauthenticated users can always visit /login, /forgot-password, /callback, and /
  // If they hit a protected route, send them to /login with the original path preserved.
  if (!isAuthenticated && !isPublicPath) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Authenticated users only auto-forward from the landing page.
  // /login remains public so it can start the backend auth flow without a self-redirect loop.
  if (isAuthenticated && pathname === '/') {
    const home = role ? ROLE_HOME[role] : undefined;
    if (home) {
      return NextResponse.redirect(new URL(home, request.url));
    }
    return NextResponse.next();
  }

  // Role-based path guard: doctor trying to access /patient/* etc.
  if (isAuthenticated && role) {
    const isWrongRole =
      (pathname.startsWith('/doctor') && role !== 'doctor') ||
      (pathname.startsWith('/patient') && role !== 'patient') ||
      (pathname.startsWith('/admin') && role !== 'admin') ||
      (pathname.startsWith('/h-admin') && role !== 'h_admin');

    if (isWrongRole) {
      return NextResponse.redirect(new URL(ROLE_HOME[role] ?? '/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
