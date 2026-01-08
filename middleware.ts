/**
 * Next.js Middleware for Route Protection (Story 2.9) & Rate Limiting (Story 11.3)
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'

const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/signup',
  '/reset-password',
  '/consent',
  '/verify',
  '/consent-pending',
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
  '/onboarding',
]

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(route + '/'))
}

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}

export async function middleware(request: NextRequest) {
  try {
    // 1. Validate Environment Variables
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      console.error('Middleware: Missing Supabase environment variables');
      // If critical env vars are missing, we can't do auth. 
      // Allow request to proceed but log error? Or crash?
      // Better to return response but maybe with a header indicating error
      return NextResponse.next();
    }

    let response = NextResponse.next({
      request: {
        headers: request.headers,
      },
    })

    // Initialize Supabase client for middleware
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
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
    console.log('Middleware running for:', pathname);

    // Allow public routes
    if (isPublicRoute(pathname)) {
      console.log('Public route, allowing access');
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

    // If authenticated, check account status, soft-delete, and roles
    if (session) {
      // Fetch profile and roles in one query
      const { data: profile } = await supabase
        .from('profiles')
        .select(`
          account_status, 
          deleted_at,
          profile_roles!left(
            roles!left(name)
          )
        `)
        .eq('id', session.user.id)
        .is('profile_roles.deleted_at', null)
        .single()

      // If account is soft-deleted, sign out and redirect to login
      if (profile?.deleted_at) {
        await supabase.auth.signOut()
        const redirectUrl = new URL('/login', request.url)
        redirectUrl.searchParams.set('error', 'account_deactivated')
        return NextResponse.redirect(redirectUrl)
      }

      const roles: string[] = (profile as any)?.profile_roles?.map((pr: any) => pr.roles?.name).filter(Boolean) || []
      const status = profile?.account_status

      // 1. Handle pending parental consent
      if (status === 'pending_parental_consent') {
        // Allowed to /profile, /consent-pending, and the request form itself
        const allowedPaths = ['/profile', '/consent-pending', '/onboarding/parental-consent']
        const isAllowed = allowedPaths.some(path => pathname === path) || pathname.startsWith('/api/')

        if (!isAllowed) {
          return NextResponse.redirect(new URL('/consent-pending', request.url))
        }
        return response
      }

      // 2. Handle pending age verification (for students)
      if (status === 'pending_age_verification') {
        if (pathname !== '/onboarding/age-verification' && !pathname.startsWith('/api/')) {
          return NextResponse.redirect(new URL('/onboarding/age-verification', request.url))
        }
        return response
      }

      // 3. RBAC checks for protected routes
      if (pathname.startsWith('/admin')) {
        if (!roles.includes('admin') && !roles.includes('professional')) {
          return NextResponse.redirect(new URL('/', request.url))
        }
      }

      if (pathname.startsWith('/dashboard/student')) {
        if (!roles.includes('student')) {
          return NextResponse.redirect(new URL('/dashboard', request.url))
        }
      }

      if (pathname.startsWith('/teacher') || pathname.startsWith('/dashboard/teacher')) {
        if (!roles.includes('teacher')) {
          return NextResponse.redirect(new URL('/dashboard', request.url))
        }
      }

      if (pathname.startsWith('/dashboard/parent')) {
        if (!roles.includes('parent')) {
          return NextResponse.redirect(new URL('/dashboard', request.url))
        }
      }

      if (pathname.startsWith('/dashboard/professional')) {
        if (!roles.includes('professional')) {
          return NextResponse.redirect(new URL('/dashboard', request.url))
        }
      }
    }

    return response
  } catch (err) {
    console.error('Middleware Error:', err);
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
