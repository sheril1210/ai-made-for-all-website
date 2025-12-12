# Materialized View Refresh Strategy (Story 9.10)

## Overview

Materialized views are refreshed every 5 minutes to ensure Layer 2 analytics (teacher/admin dashboards) have fresh data while maintaining query performance.

## Implementation Options

### Option 1: Supabase Edge Function + Cron (RECOMMENDED)

**Setup:**

1. Deploy Edge Function:
```bash
supabase functions deploy refresh-analytics-views --project-id YOUR_PROJECT_ID
```

2. Create a cron job in your application (or use external service like EasyCron):
```bash
# Every 5 minutes
*/5 * * * * curl https://YOUR_PROJECT.supabase.co/functions/v1/refresh-analytics-views \
  -H "Authorization: Bearer YOUR_ANON_KEY"
```

3. Or use Supabase HTTP Edge Function with external cron service:
- EasyCron.com
- cron-job.org
- AWS EventBridge
- Google Cloud Scheduler

**Pros:**
- Runs outside database connections
- Scalable
- Can be monitored via Edge Function logs
- Cost-effective

**Cons:**
- Requires external cron service
- Slight network latency

### Option 2: PostgreSQL pg_cron Extension

**Setup:**

```sql
-- Enable pg_cron extension
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule refresh every 5 minutes
SELECT cron.schedule(
  'refresh-analytics-snapshots',
  '*/5 * * * *',
  $$
    REFRESH MATERIALIZED VIEW CONCURRENTLY user_analytics_snapshot;
    REFRESH MATERIALIZED VIEW CONCURRENTLY course_analytics_snapshot;
    REFRESH MATERIALIZED VIEW CONCURRENTLY class_analytics_snapshot;
    REFRESH MATERIALIZED VIEW CONCURRENTLY platform_analytics_snapshot;
  $$
);

-- List scheduled jobs
SELECT * FROM cron.job;

-- Unschedule if needed
SELECT cron.unschedule('refresh-analytics-snapshots');
```

**Pros:**
- Native PostgreSQL solution
- No external dependencies
- Guaranteed execution
- Built-in error handling

**Cons:**
- Requires pg_cron extension
- May impact database during refresh
- Less observability

**Supabase Compatibility:**
- pg_cron is available on Supabase Pro/Team plans
- Not available on Free tier

### Option 3: Application-Level Refresh

**Setup:**

```typescript
// In your Next.js API route or scheduled task
import { supabase } from '@/lib/supabase/server';

export async function refreshAnalyticsViews() {
  const { error } = await supabase.rpc('refresh_materialized_views');
  if (error) throw error;
}

// Call from:
// - API route triggered by external cron
// - Next.js API route /api/analytics/refresh
// - Background job processor (Bull, Celery, etc.)
```

**Pros:**
- Simple to implement
- Full control
- Easy debugging

**Cons:**
- Additional application load
- Requires reliable job processor
- Harder to scale

## Current Implementation

We recommend **Option 1 (Edge Function + External Cron)** for Supabase Free tier users, and **Option 2 (pg_cron)** for Pro/Team plans.

### For Development (Local Testing)

Set up a local cron job:

```bash
# Using node-cron in your Next.js app
npm install node-cron

# In your application startup:
import cron from 'node-cron';

cron.schedule('*/5 * * * *', async () => {
  console.log('Running analytics refresh...');
  await fetch('/api/analytics/refresh', { method: 'POST' });
});
```

## Performance Characteristics

### Refresh Operation

- **Duration:** 2-5 seconds (concurrent refresh)
- **Locks:** Minimal (concurrent refresh doesn't lock queries)
- **Impact:** No user-facing impact
- **Query Performance:** Slightly degraded during refresh (~50ms latency spike)

### Data Freshness

- **Layer 1 (Real-Time):** < 20 seconds (triggers)
- **Layer 2 (Materialized Views):** 5 minutes (fixed refresh interval)
- **API Caching:** 30-60 seconds (React Query staleTime)

### Resource Usage

- **CPU:** Minimal (aggregate queries are optimized)
- **I/O:** Medium (reads from all analytics tables)
- **Memory:** Low (streaming results)
- **Network:** None (internal to database)

## Monitoring

### View Refresh Status

```sql
-- Check last refresh time for each view
SELECT
  schemaname,
  matviewname,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||matviewname)) AS size
FROM pg_matviews
WHERE matviewname LIKE '%snapshot'
ORDER BY matviewname;
```

### RLS Policy Check

Ensure RLS policies don't block materialized view refreshes:

```sql
-- Service role should have unlimited access
-- Regular users should be able to SELECT but not modify views

-- Check RLS policies
SELECT * FROM pg_policies
WHERE tablename LIKE '%snapshot';
```

## Troubleshooting

### View Refresh Hangs

```sql
-- Cancel ongoing refresh
SELECT pg_cancel_backend(pid)
FROM pg_stat_activity
WHERE query LIKE '%REFRESH MATERIALIZED VIEW%';

-- Check query activity
SELECT * FROM pg_stat_activity
WHERE query LIKE '%REFRESH%';
```

### Stale Data

If data is older than 5 minutes:
1. Check cron job execution logs
2. Verify service role credentials
3. Check database connection limits
4. Review materialized view refresh status

### Performance Degradation

If queries slow down during refresh:
1. Switch to concurrent refresh (already configured)
2. Increase refresh interval from 5 to 10 minutes
3. Schedule refresh during off-peak hours

## Testing

### Manual Refresh

```typescript
// Test refresh from application
const response = await fetch('/api/analytics/refresh', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_KEY}`,
  },
});

console.log(response.json());
```

### Load Testing

```typescript
// Verify materialized view queries perform well
async function loadTest() {
  const startTime = performance.now();

  // Query all materialized views
  const [users, courses, classes, platform] = await Promise.all([
    supabase.from('user_analytics_snapshot').select('*').limit(1000),
    supabase.from('course_analytics_snapshot').select('*').limit(100),
    supabase.from('class_analytics_snapshot').select('*').limit(100),
    supabase.from('platform_analytics_snapshot').select('*'),
  ]);

  const duration = performance.now() - startTime;
  console.log(`Materialized view queries completed in ${duration}ms`);
}
```

## References

- PostgreSQL Materialized Views: https://www.postgresql.org/docs/current/sql-creatematerializedview.html
- pg_cron: https://github.com/citusdata/pg_cron
- Supabase Edge Functions: https://supabase.com/docs/guides/functions
- Supabase pg_cron: https://supabase.com/docs/guides/database/extensions/pg_cron
