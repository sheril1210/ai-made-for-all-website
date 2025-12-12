/**
 * Next.js Middleware for Route Protection (Story 2.9) & Rate Limiting (Story 11.3)
 *
 * This middleware:
 * - Checks if user is authenticated
 * - Verifies account is active (deleted_at IS NULL)
 * - Enforces role-based access control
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
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'

// Public routes that don't require authentication
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/signup',
  '/reset-password',
  '/consent',
]

// Routes that require authentication
const PROTECTED_ROUTE_PREFIXES = [
  '/dashboard',
  '/profile',
  '/courses',
  '/admin',
  '/onboarding',
]

// Role-specific route mapping
const ROLE_ROUTES: Record<string, string[]> = {
  student: ['/dashboard/student'],
  teacher: ['/dashboard/teacher'],
  parent: ['/dashboard/parent'],
  professional: ['/dashboard/professional'],
  admin: ['/admin'],
}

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
 * Get required role for a specific route
 */
function getRequiredRole(pathname: string): string | null {
  for (const [role, routes] of Object.entries(ROLE_ROUTES)) {
    if (routes.some((route) => pathname.startsWith(route))) {
      return role
    }
  }
  return null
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

  // Create Supabase client for middleware
  const response = NextResponse.next()
  const supabase = createMiddlewareClient({ req: request, res: response })

  // Get session
  const {
    data: { session },
  } = await supabase.auth.getSession()

  // Redirect to login if not authenticated and trying to access protected route
  if (!session && isProtectedRoute(pathname)) {
    const redirectUrl = new URL('/login', request.url)
    redirectUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(redirectUrl)
  }

  // If user is authenticated, check account status and roles
  if (session && session.user) {
    try {
      // Check if user's account is active (deleted_at IS NULL)
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, deleted_at')
        .eq('id', session.user.id)
        .single()

      if (profileError || !profile) {
        // Unable to fetch profile, redirect to login
        await supabase.auth.signOut()
        return NextResponse.redirect(new URL('/login', request.url))
      }

      // Check if account is deactivated
      if (profile.deleted_at) {
        // Account is soft deleted, log out and redirect to login
        await supabase.auth.signOut()
        const loginUrl = new URL('/login', request.url)
        loginUrl.searchParams.set('error', 'account_deactivated')
        return NextResponse.redirect(loginUrl)
      }

      // Get user roles
      const { data: roles, error: rolesError } = await supabase
        .from('profile_roles')
        .select('role_name')
        .eq('user_id', session.user.id)
        .is('deleted_at', null)

      if (rolesError || !roles || roles.length === 0) {
        // Unable to fetch roles, redirect to login
        await supabase.auth.signOut()
        return NextResponse.redirect(new URL('/login', request.url))
      }

      const userRoles = roles.map((r) => r.role_name)
      const primaryRole = userRoles[0]

      // Check if student with pending parental consent
      if (primaryRole === 'student' && !pathname.startsWith('/onboarding')) {
        const { data: studentData } = await supabase
          .from('students')
          .select('age_group')
          .eq('id', session.user.id)
          .is('deleted_at', null)
          .single()

        if (studentData && studentData.age_group === '10-13') {
          const { data: consentData } = await supabase
            .from('parental_consents')
            .select('consent_given_at')
            .eq('student_id', session.user.id)
            .single()

          // If consent not given, redirect to consent pending page
          if (!consentData || !consentData.consent_given_at) {
            if (pathname !== '/profile' && pathname !== '/consent-pending') {
              return NextResponse.redirect(new URL('/consent-pending', request.url))
            }
          }
        }
      }

      // Check role-based access for specific routes
      const requiredRole = getRequiredRole(pathname)
      if (requiredRole && !userRoles.includes(requiredRole)) {
        // User doesn't have required role, redirect to their dashboard
        if (primaryRole === 'student') {
          return NextResponse.redirect(new URL('/dashboard/student', request.url))
        } else if (primaryRole === 'teacher') {
          return NextResponse.redirect(new URL('/dashboard/teacher', request.url))
        } else if (primaryRole === 'parent') {
          return NextResponse.redirect(new URL('/dashboard/parent', request.url))
        } else if (primaryRole === 'professional') {
          return NextResponse.redirect(new URL('/dashboard/professional', request.url))
        } else if (primaryRole === 'admin') {
          return NextResponse.redirect(new URL('/admin/dashboard', request.url))
        } else {
          return NextResponse.redirect(new URL('/dashboard', request.url))
        }
      }
    } catch (error) {
      console.error('Middleware error:', error)
      // On error, redirect to login
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  return response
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
