import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

export async function authMiddleware(request: NextRequest) {
  const session = await getSession();

  // Public paths that don't require auth
  const publicPaths = [
    '/',
    '/login',
    '/register',
    '/api/auth/register',
    '/api/auth/login',
    '/api/auth/me',
    '/api/webhooks/yookassa',
    '/privacy',
    '/terms',
    '/pricing',
    '/about',
  ];

  const isPublicPath = publicPaths.some(
    (path) => request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(path + '/')
  );

  // API paths that need special handling
  const isApiPath = request.nextUrl.pathname.startsWith('/api/');

  if (!session && !isPublicPath) {
    if (isApiPath) {
      return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
    }

    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Add user info to headers for downstream use
  const requestHeaders = new Headers(request.headers);
  if (session) {
    requestHeaders.set('x-user-id', session.sub);
    requestHeaders.set('x-user-email', session.email);
    requestHeaders.set('x-user-role', session.role);
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
};