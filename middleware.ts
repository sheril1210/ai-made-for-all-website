/**
 * Next.js Middleware for Route Protection (Story 2.9) & Rate Limiting (Story 11.3)
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'

// Public routes that don't require authentication
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/signup',
  '/reset-password',
  '/consent',
  '/onboarding/age-verification',
  '/onboarding/parental-consent',
  '/parental-consent/verify',
  '/verify',
  '/api/parental-consent/verify',
]

// Routes that MUST have authentication
const PROTECTED_ROUTE_PREFIXES = [
  '/dashboard',
  '/profile',
  '/courses',
  '/admin',
  '/teacher',
  '/student',
  '/parent',
  '/professional',
]

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(route + '/'))
}

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  // Initialize Supabase client for middleware
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

  const { pathname } = request.nextUrl

  // Allow public routes
  if (isPublicRoute(pathname)) {
    return response
  }

  // Check for session
  const { data: { session } } = await supabase.auth.getSession()

  // Redirect to login if not authenticated and trying to access protected route
  if (!session && isProtectedRoute(pathname)) {
    const redirectUrl = new URL('/login', request.url)
    redirectUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(redirectUrl)
  }

  // If authenticated, check account status for students
  if (session) {
    // Only check status for main app routes to avoid infinite redirect
    if (pathname.startsWith('/dashboard') || pathname.startsWith('/courses')) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('account_status')
        .eq('id', session.user.id)
        .single()

      if (profile?.account_status === 'pending_parental_consent') {
        return NextResponse.redirect(new URL('/onboarding/parental-consent', request.url))
      }
    }
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
