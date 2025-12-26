









import { NextRequest, NextResponse } from 'next/server';
import type { MiddlewareConfig } from 'next/server';

/**
 * Security middleware for authentication and authorization
 * Protects sensitive API routes and admin pages
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protected API routes that require authentication
  const protectedApiRoutes = [
    '/api/admin',
    '/api/courses',
    '/api/assessments',
    '/api/submissions',
    '/api/users/profile',
    '/api/certificates',
    '/api/reports',
  ];

  // Protected pages that require authentication
  const protectedPages = [
    '/admin',
    '/dashboard',
    '/profile',
    '/certificates',
    '/my-courses',
  ];

  const isProtectedApi = protectedApiRoutes.some(route => pathname.startsWith(route));
  const isProtectedPage = protectedPages.some(page => pathname.startsWith(page));

  if (isProtectedApi || isProtectedPage) {
    // Check for authentication token
    const token = request.cookies.get('access_token');
    
    if (!token) {
      // Redirect to login
      if (isProtectedApi) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // Verify token expiration (basic check)
    try {
      const decoded = JSON.parse(Buffer.from(token.value.split('.')[1], 'base64').toString());
      if (decoded.exp && decoded.exp * 1000 < Date.now()) {
        // Token expired
        if (isProtectedApi) {
          return NextResponse.json({ error: 'Token expired' }, { status: 401 });
        }
        return NextResponse.redirect(new URL('/login', request.url));
      }
    } catch (error) {
      // Invalid token format
      if (isProtectedApi) {
        return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
      }
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Add security headers to response
  const response = NextResponse.next();
  
  // Set secure cookie flags for Supabase auth tokens
  //response.headers.set('Set-Cookie', 'Path=/; HttpOnly; Secure; SameSite=Strict');
  
  return response;
}

export const config: MiddlewareConfig = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};
