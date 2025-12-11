# Story 11.3: Rate Limiting & API Protection

**Epic:** Epic 11 - Performance & Production Readiness

As a **developer**,
I want **rate limiting on API routes to prevent abuse**,
So that **the platform remains available and secure** (AR20, NFR20).

**Acceptance Criteria:**

**Given** The platform has API routes
**When** A client makes requests
**Then** Rate limiting is enforced at multiple layers (AR20):

**Layer 1: Vercel Edge Rate Limiting** (IP-based)
```javascript
// middleware.ts
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(100, '1 m'), // 100 requests per minute
});

export async function middleware(request) {
  const ip = request.ip ?? 'anonymous';
  const { success, limit, reset, remaining } = await ratelimit.limit(ip);

  if (!success) {
    return new Response('Too Many Requests', {
      status: 429,
      headers: {
        'X-RateLimit-Limit': limit.toString(),
        'X-RateLimit-Remaining': remaining.toString(),
        'X-RateLimit-Reset': reset.toString(),
      },
    });
  }

  return NextResponse.next();
}
```

**Layer 2: API Route Rate Limiting** (Endpoint-specific)
```javascript
// app/api/assessments/submit/route.ts
export async function POST(request) {
  const user = await getUser(request);

  // Check user-specific rate limit
  const limit = await checkRateLimit(user.id, 'assessment_submit', {
    max: 10, // 10 submissions per hour
    window: 3600,
  });

  if (!limit.success) {
    return Response.json(
      { error: 'Too many assessment submissions. Please wait.' },
      { status: 429 }
    );
  }

  // Process assessment submission...
}
```

**Layer 3: Supabase Row Level Security** (Database-level)
- RLS policies enforce user-specific access
- Prevents mass data extraction

**Rate Limit Configuration by Endpoint:**
- `/api/auth/login`: 5 attempts per 15 minutes (brute force protection)
- `/api/auth/register`: 3 registrations per hour per IP
- `/api/assessments/submit`: 10 submissions per hour per user
- `/api/qa/questions`: 10 questions per hour per user
- `/api/qa/replies`: 20 replies per hour per user
- `/api/certificates/verify`: 10 verifications per minute per IP (public endpoint)
- General API routes: 100 requests per minute per user

**And** Rate limit exceeded response:
```json
{
  "error": "Rate limit exceeded",
  "message": "Too many requests. Please try again later.",
  "retryAfter": 45
}
```

**And** Response headers:
- `X-RateLimit-Limit`: Maximum requests allowed
- `X-RateLimit-Remaining`: Requests remaining
- `X-RateLimit-Reset`: Unix timestamp when limit resets

---

## Technical Implementation Overview

**Note:** This story implements backend/infrastructure enhancements for production readiness rather than user-facing UI components.

**Key Technical Aspects:**
- Three-layer rate limiting architecture: Vercel Edge (IP-based), API routes (user/endpoint-specific), and Supabase RLS (database-level)
- Upstash Redis integration for distributed rate limiting state across serverless functions
- Sliding window algorithm for accurate request counting over time periods
- Endpoint-specific rate limits tailored to usage patterns (login, registration, assessments, Q&A)
- Graceful degradation with informative error responses including retry-after timing
- Rate limit headers exposed to clients for transparent request quota visibility

**Integration Points:**
- Users receive clear feedback when rate limits are exceeded with retry timing information
- Frontend can implement client-side rate limit indicators using response headers
- Authentication endpoints protected against brute force attacks (5 attempts per 15 minutes)
- Public endpoints (certificate verification) protected from abuse while remaining accessible
- Platform stability maintained during traffic spikes by throttling excessive requests
- Assessment submission experience preserved with generous limits (10 per hour per user)

---
