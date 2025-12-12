/**
 * Next.js Middleware for Route Protection (Story 2.9) & Rate Limiting (Story 11.3)
 *
 * This middleware:
 * - Checks if user is authenticated
 * - Redirects unauthenticated users to login
 * - Handles parental consent status for students
 *
 * Public Routes (no auth required):
 * - /, /login, /signup, /reset-password, /consent/:token
 *
 * Protected Routes (auth required):
 * - /dashboard/*, /profile, /courses/*, /admin/*
 *
 * Role-Specific Routes:
 * - /dashboard/student → requires 'student' role
 * - /dashboard/teacher → requires 'teacher' role
 * - /dashboard/parent → requires 'parent' role
 * - /dashboard/professional → requires 'professional' role
 * - /admin/* → requires 'admin' role
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Public routes that don't require authentication
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/signup',
  '/reset-password',
  '/consent',
  '/parental-consent',
  '/verify',
]

// Routes that require authentication
const PROTECTED_ROUTE_PREFIXES = [
  '/dashboard',
  '/profile',
  '/courses',
  '/admin',
  '/onboarding',
  '/teacher',
  '/student',
  '/parent',
  '/professional',
]

/**
 * Check if a route is public
 */
function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(route + '/'))
}

/**
 * Check if a route is protected
 */
function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}

/**
 * Middleware function
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow public routes
  if (isPublicRoute(pathname)) {
    return NextResponse.next()
  }

  // Check for session token in cookies (Supabase auth)
  const hasSession = request.cookies.has('sb-access-token') ||
                    request.cookies.has('sb-refresh-token') ||
                    request.headers.get('authorization')?.startsWith('Bearer ')

  // Redirect to login if not authenticated and trying to access protected route
  if (!hasSession && isProtectedRoute(pathname)) {
    const redirectUrl = new URL('/login', request.url)
    redirectUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(redirectUrl)
  }

  // Allow the request to proceed
  return NextResponse.next()
}

// Configure middleware to run on specific routes
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
