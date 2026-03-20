import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { NextResponse } from 'next/server'

// Singleton Redis instance for better performance in serverless
let redisInstance: Redis | null = null


function getRedis() {
  if (!redisInstance) {
    if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
      console.warn('Upstash Redis environment variables are missing. Rate limiting will be disabled (fail-open).')
      return null
    }
    redisInstance = Redis.fromEnv()
  }
  return redisInstance
}

export type RateLimitResult = {
  success: boolean
  limit: number
  remaining: number
  reset: number
}

/**
 * Check rate limit for a specific identifier (user ID or IP) and context (e.g. 'auth_login')
 */
export async function checkRateLimit(
  identifier: string,
  context: string,
  config: { max: number; window: string | number },
  bypassHeader?: string | null
): Promise<RateLimitResult> {
  // Story 11.8: Scalability & Load Testing
  // Bypass rate limiting if the authorized load test secret is provided
  if (bypassHeader && process.env.LOAD_TEST_BYPASS_SECRET && bypassHeader === process.env.LOAD_TEST_BYPASS_SECRET) {
    return {
      success: true,
      limit: config.max,
      remaining: config.max,
      reset: Date.now()
    }
  }

  const redis = getRedis()
  
  if (!redis) {
    // Fail-open strategy if Redis is not configured
    return {
      success: true,
      limit: config.max,
      remaining: config.max,
      reset: Date.now()
    }
  }

  // Parse window if it is a number (seconds)
  const windowParam = typeof config.window === 'number' ? `${config.window} s` : config.window

  const ratelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(config.max, windowParam as any),
    prefix: `@upstash/ratelimit/${context}`,
  })

  try {
    const { success, limit, remaining, reset } = await ratelimit.limit(identifier)
    return { success, limit, remaining, reset }
  } catch (error) {
    console.error(`Rate limit check failed for ${context}:`, error)
    // Fail-open strategy on unexpected errors
    return {
      success: true,
      limit: config.max,
      remaining: config.max,
      reset: Date.now()
    }
  }
}

/**
 * Common rate limit configurations as defined in the story
 */
export const RATE_LIMIT_CONFIGS = {
  AUTH_LOGIN: { max: 5, window: '15 m' },
  AUTH_REGISTER: { max: 3, window: '1 h' },
  ASSESSMENT_SUBMIT: { max: 10, window: '1 h' },
  QA_QUESTION: { max: 10, window: '1 h' },
  QA_REPLY: { max: 20, window: '1 h' },
  CERTIFICATE_VERIFY: { max: 10, window: '1 m' },
  GENERAL_API: { max: 100, window: '1 m' },
} as const

/**
 * Standard 429 response formatter
 */
export function rateLimitResponse(result: RateLimitResult, message?: string) {
  const retryAfter = Math.max(0, Math.ceil((result.reset - Date.now()) / 1000))
  
  return NextResponse.json(
    { 
      error: 'Rate limit exceeded',
      message: message || 'Too many requests. Please try again later.',
      retryAfter
    },
    { 
      status: 429,
      headers: {
        'X-RateLimit-Limit': result.limit.toString(),
        'X-RateLimit-Remaining': result.remaining.toString(),
        'X-RateLimit-Reset': result.reset.toString(),
        'Retry-After': retryAfter.toString()
      }
    }
  )
}
