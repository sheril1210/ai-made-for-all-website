/**
 * Next.js Middleware for Route Protection (Story 2.9) & Rate Limiting (Story 11.3)
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

// Global rate limiter (Layer 1) initialization
// Using a lazy approach to avoid crashing if env vars are missing
const getRatelimit = () => {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    return null
  }
  return new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(100, '1 m'), // 100 requests per minute
  })
}

const globalRatelimit = getRatelimit()



const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/signup',
  '/reset-password',
  '/consent',
  '/verify',
  '/consent-pending',
  '/onboarding/age-verification',
  '/onboarding/parental-consent',
  '/onboarding/verification',
  '/parent-child-link/accept',
  '/parental-consent/verify',
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/welcome',
  '/api/auth/login-notification',
  '/api/localtunnel-bypass',
  '/api/health',
  '/update-password',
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
  '/api',
]

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(route + '/'))
}

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix + '/'))
}

export async function middleware(request: NextRequest) {
  try {
    const { pathname } = request.nextUrl
    console.log(`[DEBUG] Middleware START: ${pathname}`);

    // Layer 1: IP-based Rate Limiting (100 req/min)
    // Only apply rate limiting to API routes or all routes as per story
    const ip = request.ip ?? 'anonymous'
    try {
      if (globalRatelimit) {
        const { success, limit, reset, remaining } = await globalRatelimit.limit(`global_${ip}`)
        
        if (!success) {
          return new Response(JSON.stringify({
            error: "Rate limit exceeded",
            message: "Too many requests. Please try again later.",
            retryAfter: Math.floor((reset - Date.now()) / 1000)
          }), {
            status: 429,
            headers: {
              'Content-Type': 'application/json',
              'X-RateLimit-Limit': limit.toString(),
              'X-RateLimit-Remaining': remaining.toString(),
              'X-RateLimit-Reset': reset.toString(),
            },
          })
        }
      }
    } catch (error) {

      // If Upstash is down, log and continue to avoid breaking the app (fail-open)
      console.error('Rate limiting error:', error)
    }

    if (pathname.startsWith('/notifications')) {

      console.log(`[DEBUG] Notifications route accessed. Cookies present: ${request.cookies.getAll().length}`);
    }

    const host = request.headers.get('host') || '';
    const isLocaltunnel = host.includes('loca.lt');

    // 1. Universally set bypass cookie for localtunnel
    let response = NextResponse.next();
    if (isLocaltunnel) {
      response.cookies.set('bypass-tunnel-reminder', 'true', {
        path: '/',
        maxAge: 60 * 60 * 24 * 365,
        sameSite: 'lax', // Use 'lax' for same-site consistency
        secure: true,
      });
    }

    // 2. Handle public routes immediately
    if (isPublicRoute(pathname)) {
      console.log(`[DEBUG] Public route allowed: ${pathname}`);
      return response;
    }

    // 3. Validate Environment Variables
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      console.error('Middleware: Missing Supabase environment variables');
      return response; // Return the response we already created
    }

  // Initialize Supabase client for middleware - using the existing 'response' variable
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
              secure: true,
              sameSite: 'strict',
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
              secure: true,
              sameSite: 'strict',
            })
          },
        },
      }
    )


    // Check for session using getUser() which validates the token on the server
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    console.log(`[DEBUG] Cookie names: ${request.cookies.getAll().map(c => c.name).join(', ')}`);
    if (user) {
      console.log(`[DEBUG] Middleware: User found: ${user.id} (${user.email})`);
    } else {
      console.log(`[DEBUG] Middleware: No user found.`);
    }

    if (authError) {
      // Only log error if not 'Auth session missing!' which is expected for unauth users
      if (authError.message !== 'Auth session missing!') {
        console.log(`[DEBUG] getUser error: ${authError.message}`);
      } else {
        console.log(`[DEBUG] getUser error: Auth session missing! (Expected for unauthenticated requests)`);
      }
    }

    // Helper to preserve cookies on redirect
    const redirect = (url: URL) => {
      const redirectResponse = NextResponse.redirect(url)
      // Copy cookies from the 'response' object (which tracks updates) to the redirect response
      response.cookies.getAll().forEach(cookie => {
        redirectResponse.cookies.set(cookie.name, cookie.value, cookie)
      })
      return redirectResponse
    }

    // Redirect to login if not authenticated and trying to access protected route
    if (!user && isProtectedRoute(pathname)) {
      console.log(`[DEBUG] Middleware: REDIRECTING to /login. Reason: No valid session/user found. Target path: ${pathname}`);
      if (authError) {
        console.log(`[DEBUG] Middleware: Redirect trigger auth error: ${authError.message}`);
      }
      const redirectUrl = new URL('/login', request.url)
      redirectUrl.searchParams.set('redirect', pathname)
      return redirect(redirectUrl) // Use the helper to ensure cookies are passed if any were set
    }

    // If authenticated, check account status, soft-delete, and roles
    if (user) {
      console.log(`[DEBUG] User Authenticated: ${user.id} | Path: ${pathname}`);

      // Layer 2: General API per-user rate limit (100 req/min)
      if (pathname.startsWith('/api/')) {
        try {
          if (globalRatelimit) {
            const { success, limit, reset, remaining } = await globalRatelimit.limit(`api_user_${user.id}`)
            if (!success) {
              return new Response(JSON.stringify({
                error: "Rate limit exceeded",
                message: "Too many API requests. Please try again later.",
                retryAfter: Math.floor((reset - Date.now()) / 1000)
              }), {
                status: 429,
                headers: {
                  'Content-Type': 'application/json',
                  'X-RateLimit-Limit': limit.toString(),
                  'X-RateLimit-Remaining': remaining.toString(),
                  'X-RateLimit-Reset': reset.toString(),
                },
              })
            }
          }
        } catch (e) {
          console.error('User API rate limit error:', e)
        }
      }



      // Fetch profile and roles in one query
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select(`
          account_status, 
          deleted_at,
          profile_roles!left(
            roles!left(name)
          )
        `)
        .eq('id', user.id)
        .is('profile_roles.deleted_at', null)
        .single()

      if (profileError) {
        console.error('[DEBUG] Middleware profile fetch error:', profileError);
      }

      // If account is soft-deleted, sign out and redirect to login
      if (profile?.deleted_at) {
        console.log('[DEBUG] Redirecting to login: Account soft-deleted');
        await supabase.auth.signOut()
        const redirectUrl = new URL('/login', request.url)
        redirectUrl.searchParams.set('error', 'account_deactivated')
        return redirect(redirectUrl)
      }

      const roles: string[] = (profile as any)?.profile_roles?.map((pr: any) => pr.roles?.name).filter(Boolean) || []
      const status = profile?.account_status

      // 1. Handle pending parental consent
      if (status === 'pending_parental_consent') {
        const allowedPaths = ['/profile', '/consent-pending', '/onboarding/parental-consent', '/onboarding/verification']
        const isAllowed = allowedPaths.some(path => pathname === path) || pathname.startsWith('/api/')

        if (!isAllowed) {
          console.log('[DEBUG] Redirecting to consent-pending (status check)');
          return redirect(new URL('/consent-pending', request.url))
        }
        // If they are on /onboarding/parental-consent, let them stay there to update email if needed
        return response
      }

      // 2. Handle pending age verification (for students)
      if (status === 'pending_age_verification') {
        if (pathname !== '/onboarding/age-verification' && !pathname.startsWith('/api/')) {
          console.log('[DEBUG] Redirecting to age-verification');
          return redirect(new URL('/onboarding/age-verification', request.url))
        }
        return response
      }

      // 3. COPPA Compliance: Explicit check for students strictly UNDER 13
      if (roles.includes('student')) {
        const { data: studentData } = await supabase
          .from('students')
          .select('age_group')
          .eq('id', user.id)
          .single();

        if (studentData?.age_group === '10-13') {
          // Check if consent is actually granted
          const { data: consentData } = await supabase
            .from('parental_consents')
            .select('consent_given_at')
            .eq('student_id', user.id)
            .maybeSingle();

          if (!consentData?.consent_given_at) {
            console.log('[DEBUG] Student < 13 without verified consent. Checking redirect.');
            // Allow them to be on either the request page or the pending page
            const target = status === 'pending_parental_consent' ? '/consent-pending' : '/onboarding/parental-consent';
            const allowedCOPPA = ['/onboarding/parental-consent', '/consent-pending', '/onboarding/verification'];
            
            if (!allowedCOPPA.includes(pathname) && !pathname.startsWith('/api/')) {
              console.log(`[DEBUG] Redirecting to ${target} from ${pathname}`);
              return redirect(new URL(target, request.url));
            }
          }
        }
      }

      // 4. RBAC checks for protected routes
      if (pathname.startsWith('/admin')) {
        const isAdminEmail = user.email === 'sherilaimadeforall@gmail.com'
        if (!roles.includes('admin') && !isAdminEmail) {
          console.log('[DEBUG] Redirecting non-admin from /admin');
          return redirect(new URL('/', request.url))
        }
      }

      if (pathname.startsWith('/dashboard/student')) {
        if (!roles.includes('student')) {
          console.log('[DEBUG] Redirecting non-student from /dashboard/student');
          return redirect(new URL('/dashboard', request.url))
        }
      }

      if (pathname.startsWith('/teacher') || pathname.startsWith('/dashboard/teacher')) {
        if (!roles.includes('teacher')) {
          console.log('[DEBUG] Redirecting non-teacher from /teacher');
          return redirect(new URL('/dashboard', request.url))
        }
      }

      if (pathname.startsWith('/dashboard/parent')) {
        if (!roles.includes('parent')) {
          console.log('[DEBUG] Redirecting non-parent from /dashboard/parent');
          return redirect(new URL('/dashboard', request.url))
        }
      }

      if (pathname.startsWith('/my-learning/analytics')) {
        const allowedAnalyticsRoles = ['professional', 'student'];
        const hasAccess = allowedAnalyticsRoles.some(role => roles.includes(role));
        if (!hasAccess) {
          console.log('[DEBUG] Redirecting unauthorized user from /my-learning/analytics');
          return redirect(new URL('/dashboard', request.url))
        }
      }
    }

    // Final bypass cookie check for all responses
    if (isLocaltunnel) {
      response.cookies.set('bypass-tunnel-reminder', 'true', {
        path: '/',
        maxAge: 60 * 60 * 24 * 365,
        sameSite: 'none',
        secure: true,
      });
    }

    return response
  } catch (err) {
    console.error('Middleware Error:', err);
    return NextResponse.next(); // Fail open if critical error, or redirect to error page
  }
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
