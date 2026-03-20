export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { checkRateLimit, RATE_LIMIT_CONFIGS, rateLimitResponse } from '@/lib/rate-limit'
import { authLogger } from '@/lib/logger'
export async function POST(request: Request) {
  const { email, password, options } = await request.json()
  const normalizedEmail = email.toLowerCase().trim()
  try {
    // Get client IP for rate limiting
    // ...
    const ip = request.headers.get('x-forwarded-for') || 'anonymous'
    // Layer 2: API Route Rate Limiting (IP-based registration protection)
    const limit = await checkRateLimit(ip, 'auth_register', RATE_LIMIT_CONFIGS.AUTH_REGISTER)
    if (!limit.success) {
      authLogger.registrationFailed(normalizedEmail, 'Rate limit exceeded')
      return rateLimitResponse(limit, 'Too many registration attempts. Please try again in an hour.')
    }
    const cookieStore = await cookies()
    const supabase = createServerClient(cookieStore)
    const { data, error } = await supabase.auth.signUp({ 
      email: normalizedEmail,
      password,
      options: options || {}
    })
    if (error) {
      authLogger.registrationFailed(normalizedEmail, error.message)
      return NextResponse.json(
        { error: error.message },
        { status: error.status || 400 }
      )
    }
    const userId = data.user?.id
    if (userId) {
      authLogger.registrationSuccess(userId, normalizedEmail)
    }
    return NextResponse.json({ 
      user: data.user,
      session: data.session
    })
  } catch (error) {
    console.error('Registration API error:', error)
    return NextResponse.json(
      { error: 'An unexpected error occurred during registration' },
      { status: 500 }
    )
  }
}
