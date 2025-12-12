/**
 * Rate Limiting Utility (Story 11.3)
 *
 * This module provides rate limiting functionality for API routes.
 * It uses an in-memory store with automatic cleanup for development.
 * In production, this should be replaced with Upstash Redis or similar.
 */

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

interface RateLimitOptions {
  max: number; // Maximum number of requests
  window: number; // Time window in seconds
}

interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

// In-memory store (for development/testing)
// In production, use Upstash Redis: https://upstash.com
const store: RateLimitStore = {};

/**
 * Check rate limit for a key (user ID, IP address, etc.)
 */
export async function checkRateLimit(
  key: string,
  options: RateLimitOptions
): Promise<RateLimitResult> {
  const now = Date.now();
  const data = store[key];

  // Initialize or reset if window expired
  if (!data || now > data.resetTime) {
    store[key] = {
      count: 1,
      resetTime: now + options.window * 1000,
    };

    return {
      success: true,
      limit: options.max,
      remaining: options.max - 1,
      reset: Math.floor(store[key].resetTime / 1000),
    };
  }

  // Increment counter
  data.count += 1;

  const success = data.count <= options.max;
  const remaining = Math.max(0, options.max - data.count);
  const reset = Math.floor(data.resetTime / 1000);

  // Cleanup old entries every 1000 checks
  if (Math.random() < 0.001) {
    for (const k in store) {
      if (now > store[k].resetTime) {
        delete store[k];
      }
    }
  }

  return {
    success,
    limit: options.max,
    remaining,
    reset,
  };
}

/**
 * Create a response for rate limit exceeded
 */
export function rateLimitExceededResponse(result: RateLimitResult) {
  const retryAfter = Math.ceil((result.reset - Date.now() / 1000));

  return new Response(
    JSON.stringify({
      error: 'Rate limit exceeded',
      message: 'Too many requests. Please try again later.',
      retryAfter,
    }),
    {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'X-RateLimit-Limit': result.limit.toString(),
        'X-RateLimit-Remaining': result.remaining.toString(),
        'X-RateLimit-Reset': result.reset.toString(),
        'Retry-After': retryAfter.toString(),
      },
    }
  );
}

/**
 * Extract client IP from request headers
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : null;
  return ip || request.headers.get('x-real-ip') || 'unknown';
}

/**
 * Rate limit endpoint-specific requests
 * Usage in API routes:
 *
 * export async function POST(request: Request) {
 *   const user = await getUser(request);
 *   const result = await checkRateLimit(
 *     `assessment_submit_${user.id}`,
 *     { max: 10, window: 3600 }
 *   );
 *
 *   if (!result.success) {
 *     return rateLimitExceededResponse(result);
 *   }
 *
 *   // Process request...
 * }
 */
