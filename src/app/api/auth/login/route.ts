export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { checkRateLimit, RATE_LIMIT_CONFIGS, rateLimitResponse } from '@/lib/rate-limit'
import { authLogger, apiLogger } from '@/lib/logger'
export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()
    // Get client IP for rate limiting
    const ip = request.headers.get('x-forwarded-for') || 'anonymous'
    // Layer 2: API Route Rate Limiting (IP-based brute force protection)
    const bypassSecret = request.headers.get('x-load-test-secret')
    const limit = await checkRateLimit(ip, 'auth_login', RATE_LIMIT_CONFIGS.AUTH_LOGIN, bypassSecret)
    if (!limit.success) {
      authLogger.loginFailed(email, 'Rate limit exceeded')
      return rateLimitResponse(limit, 'Too many login attempts. Please try again in 15 minutes.')
    }
    const cookieStore = await cookies()
    const supabase = createServerClient(cookieStore)
    const { data, error } = await supabase.auth.signInWithPassword({ 
      email: email.toLowerCase().trim(), 
      password 
    })
    if (error) {
      authLogger.loginFailed(email, error.message)
      return NextResponse.json(
        { error: error.message },
        { status: error.status || 400 }
      )
    }
    if (data.user) {
      authLogger.loginSuccess(data.user.id)
    }
    return NextResponse.json({ 
      user: data.user,
      session: data.session
    })
  } catch (error) {
    apiLogger.error('POST', '/api/auth/login', 500, error instanceof Error ? error : new Error(String(error)))
    return NextResponse.json(
      { error: 'An unexpected error occurred during login' },
      { status: 500 }
    )
  }
}
