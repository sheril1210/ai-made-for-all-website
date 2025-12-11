# Story 11.5: Monitoring, Logging & Error Tracking

**Epic:** Epic 11 - Performance & Production Readiness

As a **developer and admin**,
I want **comprehensive monitoring and error tracking**,
So that **I can quickly identify and resolve issues** (AR17, AR38).

**Acceptance Criteria:**

**Given** The platform is in production
**When** Errors or performance issues occur
**Then** The following monitoring systems are active:

**1. Error Tracking: Sentry (AR17, AR38)**
```javascript
// sentry.client.config.ts
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1, // 10% of transactions
  beforeSend(event, hint) {
    // Filter out known issues or PII
    return event;
  },
});
```

**Sentry Captures:**
- ✅ JavaScript errors (client-side)
- ✅ API route errors (server-side)
- ✅ Unhandled promise rejections
- ✅ Performance traces (slow API calls, slow page loads)

**2. Structured Logging (AR38):**
```javascript
// lib/logger.ts
import pino from 'pino';

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  formatters: {
    level: (label) => ({ level: label }),
  },
});

// Usage
logger.info({ userId: user.id, action: 'login' }, 'User logged in');
logger.error({ error: err, userId: user.id }, 'Assessment submission failed');
```

**Log Levels:**
- `error`: Critical errors requiring immediate attention
- `warn`: Warnings (e.g., rate limit exceeded)
- `info`: Important events (login, enrollment, certificate generation)
- `debug`: Debugging information (not logged in production)

**3. Vercel Analytics (Performance):**
- ✅ Real User Monitoring (RUM) for Core Web Vitals
- ✅ Page load times tracked automatically
- ✅ Geo-distributed performance metrics

**4. Supabase Logs:**
- ✅ Database query logs (slow queries flagged)
- ✅ API request logs (RLS policy violations logged)
- ✅ Storage access logs

**5. Custom Health Check Endpoint:**
```javascript
// app/api/health/route.ts
export async function GET() {
  try {
    // Check database connection
    const { data, error } = await supabase.from('profiles').select('id').limit(1);
    if (error) throw error;

    // Check storage access
    const { data: buckets } = await supabase.storage.listBuckets();
    if (!buckets) throw new Error('Storage unavailable');

    return Response.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'up',
        storage: 'up',
      },
    });
  } catch (error) {
    return Response.json(
      {
        status: 'unhealthy',
        error: error.message,
      },
      { status: 503 }
    );
  }
}
```

**6. Alerting:**
- Sentry alerts for critical errors (send to admin Slack or email)
- Vercel alerts for deployment failures
- Custom alerts for:
  - Error rate > 1% of requests
  - API response time > 3 seconds (95th percentile)
  - Database query time > 5 seconds

---

## Technical Implementation Overview

**Note:** This story implements backend/infrastructure enhancements for production readiness rather than user-facing UI components.

**Key Technical Aspects:**
- Sentry integration for comprehensive error tracking across client-side, server-side, and API routes
- Structured logging with Pino for JSON-formatted, searchable log entries
- Performance tracing with configurable sampling rate (10%) to capture slow operations
- Custom health check endpoint monitoring database and storage service availability
- Vercel Analytics providing Real User Monitoring (RUM) for Core Web Vitals
- Multi-level alerting system for critical errors, performance degradation, and service availability

**Integration Points:**
- Developers receive immediate notifications when errors affect users
- Error context includes user information and actions leading to failures for faster debugging
- Frontend performance metrics (page load times, Core Web Vitals) tracked automatically
- Admin dashboard displays health status and recent error trends
- Users experience faster bug resolution through comprehensive error context and stack traces
- Performance bottlenecks identified proactively before impacting user experience

---
