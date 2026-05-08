import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/login', '/forgot-password', '/callback', '/'];
const ROLE_HOME: Record<string, string> = {
  doctor: '/doctor/dashboard',
  patient: '/patient/dashboard',
  admin: '/admin/dashboard',
  hospital_admin: '/hospital-admin/dashboard',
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

  // Unauthenticated user trying to access protected route
  if (!isAuthenticated && !isPublicPath) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Authenticated user trying to access auth pages or landing → redirect to their dashboard
  if (isAuthenticated && isPublicPath) {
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
      (pathname.startsWith('/hospital-admin') && role !== 'hospital_admin');

    if (isWrongRole) {
      return NextResponse.redirect(new URL(ROLE_HOME[role] ?? '/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
