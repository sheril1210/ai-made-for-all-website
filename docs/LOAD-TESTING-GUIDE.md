# Load Testing Guide

**Epic:** Epic 11 - Performance & Production Readiness
**Story:** 11.8 - Scalability & Load Testing
**Status:** Production Ready

---

## Overview

This guide describes the load testing framework for the AI Made For All platform. Load testing ensures the platform can handle 1,000 concurrent users (NFR25) and 10,000 monthly active users (NFR26) while maintaining performance targets.

**Performance Targets:**
- API response time: < 500ms (P95) ✓
- Database query time: < 200ms (P95) ✓
- Error rate: < 0.5% ✓
- Assessment submission: < 1.5 seconds ✓

---

## Load Testing Tools

### 1. Artillery.io (Recommended)

**Installation:**
```bash
npm install -g artillery
```

**Run Dashboard Load Test (1,000 concurrent users):**
```bash
export BASE_URL="https://ai-made-for-all.com"
export ADMIN_TOKEN="your-admin-token"

artillery run tests/load/artillery-dashboard.yml
```

**Run with Custom Configuration:**
```bash
artillery run tests/load/artillery-dashboard.yml \
  --target "https://staging.ai-made-for-all.com" \
  --output results/load-test-$(date +%s).json
```

**View Results:**
```bash
artillery report results/load-test-1702340400.json
```

**Advantages:**
- Simple YAML configuration
- Browser-based reporting
- Custom JavaScript processing
- Good documentation
- Integrates with CI/CD

### 2. K6 (For Extreme Scale Testing)

**Installation:**
```bash
# macOS
brew install k6

# Windows
choco install k6

# Linux
sudo apt-get install k6
```

**Run K6 Load Test:**
```bash
BASE_URL="https://ai-made-for-all.com" \
ADMIN_TOKEN="your-admin-token" \
k6 run tests/load/k6-load-test.js
```

**Run with Output to File:**
```bash
BASE_URL="https://ai-made-for-all.com" \
k6 run tests/load/k6-load-test.js \
  --out csv=results/k6-metrics.csv \
  --out json=results/k6-results.json
```

**Advantages:**
- Handles extreme concurrency (10,000+ users)
- Lower resource consumption
- Better for cloud load testing
- Go-based, very fast
- Great for stress testing

---

## Load Test Scenarios

### Scenario 1: Dashboard Load (50% of users)

**User Journey:**
1. Login
2. View profile
3. View dashboard
4. View analytics (30-day trend)
5. Browse courses
6. Logout

**Expected Performance:**
- Average response time: 200-400ms
- 95th percentile: < 500ms
- Error rate: < 0.5%

**Run Test:**
```bash
artillery run tests/load/artillery-dashboard.yml \
  --scenario student_dashboard
```

### Scenario 2: Assessment Submission (30% of users)

**User Journey:**
1. Login
2. Get active assessments
3. Submit assessment with responses
4. View results

**Expected Performance:**
- Assessment submission: < 1.5 seconds
- Error rate: < 0.5%
- Database query time: < 200ms

**Run Test:**
```bash
artillery run tests/load/artillery-dashboard.yml \
  --scenario assessment_submission
```

### Scenario 3: Teacher Management (15% of users)

**User Journey:**
1. Login as teacher
2. View teacher dashboard
3. Get classes
4. Get class students
5. View class analytics

**Expected Performance:**
- Response time: < 500ms
- Student list loading: < 1.5s
- Error rate: < 0.5%

**Run Test:**
```bash
artillery run tests/load/artillery-dashboard.yml \
  --scenario teacher_management
```

### Scenario 4: Peak School Hours (150% of target)

**Configuration:**
- 1,500 concurrent users (150% of 1,000 target)
- All user types
- Sustained for 5 minutes

**Expected Performance:**
- Response time may increase slightly
- No performance degradation
- Error rate remains < 0.5%

**Run Test:**
```bash
artillery run tests/load/artillery-dashboard.yml \
  --ramp 1500
```

---

## Scalability Strategy

### 1. Horizontal Scaling (Vercel Edge Functions)

**How it Works:**
- Vercel automatically scales edge functions based on incoming traffic
- Functions run on Vercel's global network
- No manual scaling required

**Configuration:**
```javascript
// next.config.js
module.exports = {
  experimental: {
    isrMemoryCacheSize: 52 * 1024 * 1024, // ISR cache
  },
}
```

### 2. Database Connection Pooling (Supabase)

**Configuration:**
- Supabase Pro plan includes connection pooling
- Supports 1,000+ concurrent connections
- PgBouncer handles connection management

**Monitor Connections:**
```sql
-- Check current connections
SELECT count(*) FROM pg_stat_activity;

-- Check connection limits
SHOW max_connections;
```

### 3. Read Replicas (Post-MVP)

**Future Enhancement:**
- Supabase Enterprise plan includes read replicas
- Offload read operations from primary database
- Improve query response times

**Configuration:**
```typescript
// Separate connections for reads vs writes
const readDb = createClient(SUPABASE_URL, READ_REPLICA_KEY);
const writeDb = createClient(SUPABASE_URL, PRIMARY_KEY);

// Route read operations to replica
export async function getDashboard(userId: string) {
  return readDb
    .from('dashboard_cache')
    .select('*')
    .eq('user_id', userId)
    .single();
}
```

### 4. CDN for Static Assets (Story 11.2)

**Benefits:**
- Reduces backend load
- Faster asset delivery
- Caches static content globally

**Configured Assets:**
- JavaScript bundles
- CSS files
- Images and media
- Fonts

---

## Running Load Tests in CI/CD

### GitHub Actions Workflow

**File:** `.github/workflows/load-test.yml`

```yaml
name: Load Testing

on:
  schedule:
    - cron: '0 2 * * 0' # Weekly on Sunday at 2 AM UTC
  workflow_dispatch:
    inputs:
      scenario:
        description: 'Load test scenario'
        required: true
        default: 'dashboard'

jobs:
  load-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Install Artillery
        run: npm install -g artillery

      - name: Run Load Test
        env:
          BASE_URL: https://staging.ai-made-for-all.com
          ADMIN_TOKEN: ${{ secrets.STAGING_ADMIN_TOKEN }}
        run: |
          artillery run tests/load/artillery-dashboard.yml \
            --output results/load-test-${{ github.run_id }}.json

      - name: Generate Report
        run: artillery report results/load-test-${{ github.run_id }}.json

      - name: Upload Results
        uses: actions/upload-artifact@v3
        with:
          name: load-test-results
          path: results/

      - name: Check Performance Thresholds
        run: |
          # Parse results and verify thresholds
          ./scripts/validate-load-test.sh results/load-test-${{ github.run_id }}.json
```

### Performance Validation Script

**File:** `scripts/validate-load-test.sh`

```bash
#!/bin/bash
# Validate load test results against performance thresholds

RESULTS_FILE=$1

if [ -z "$RESULTS_FILE" ]; then
  echo "Usage: $0 <results-file.json>"
  exit 1
fi

echo "Validating load test results..."

# Extract metrics
RESPONSE_TIME=$(jq '.aggregate.latency.p95' "$RESULTS_FILE")
ERROR_RATE=$(jq '.aggregate.codes."5xx" / .aggregate.total' "$RESULTS_FILE")

THRESHOLD_RESPONSE_TIME=500 # ms
THRESHOLD_ERROR_RATE=0.005   # 0.5%

echo "Response Time (P95): ${RESPONSE_TIME}ms (threshold: ${THRESHOLD_RESPONSE_TIME}ms)"
echo "Error Rate: ${ERROR_RATE} (threshold: ${THRESHOLD_ERROR_RATE})"

# Check thresholds
if (( $(echo "$RESPONSE_TIME > $THRESHOLD_RESPONSE_TIME" | bc -l) )); then
  echo "FAIL: Response time exceeds threshold"
  exit 1
fi

if (( $(echo "$ERROR_RATE > $THRESHOLD_ERROR_RATE" | bc -l) )); then
  echo "FAIL: Error rate exceeds threshold"
  exit 1
fi

echo "PASS: All performance thresholds met"
exit 0
```

---

## Monitoring During Load Tests

### Real-Time Metrics

**Console Output:**
```bash
artillery run tests/load/artillery-dashboard.yml \
  -q (quiet mode for cleaner output)
```

**Expected Output:**
```
Scenarios launched:  1000
Scenarios completed: 1000
Requests launched:   5000
Requests completed:  4999
Request rate: 283/sec
Response time (msec):
  mean:    175.1
  median:  145.2
  p95:     487.3
  p99:     1200.5
Codes:
  200: 4999
  500: 1
Error rate: 0.02%
```

### Database Monitoring

**Monitor Query Performance:**
```sql
-- Enable query logging
ALTER SYSTEM SET log_min_duration_statement = 500; -- Log queries > 500ms

-- Reload configuration
SELECT pg_reload_conf();

-- Check active queries
SELECT pid, usename, application_name, query, query_start
FROM pg_stat_activity
WHERE state = 'active'
ORDER BY query_start;

-- Check slow query logs
SELECT query, mean_time, calls
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;
```

### Application Monitoring

**Monitor API Response Times:**
```typescript
// Add to middleware for monitoring
export async function middleware(request: NextRequest) {
  const startTime = performance.now();

  const response = NextResponse.next();

  const duration = performance.now() - startTime;
  console.log(`[API] ${request.method} ${request.nextUrl.pathname} ${duration.toFixed(0)}ms`);

  return response;
}
```

---

## Load Testing Results Interpretation

### Sample Results

```
Total Requests:    5,000
Successful:        4,995
Failed:            5
Success Rate:      99.9%

Response Times:
  Average:         175ms
  Median:          145ms
  95th percentile: 487ms
  99th percentile: 1200ms
  Min:             45ms
  Max:             3500ms

Error Rate:        0.1% ✓ (within 0.5% threshold)
Concurrent Users:  1,000 ✓
Assessment Submissions: 1.2s avg ✓ (within 1.5s threshold)
```

### Performance Analysis

**Green Zone (Good Performance):**
- Response time (P95) < 500ms
- Error rate < 0.5%
- Success rate > 99.5%
- Assessment submission < 1.5s

**Yellow Zone (Acceptable, Monitor):**
- Response time (P95) 500-800ms
- Error rate 0.5%-1%
- Success rate 99%-99.5%
- Assessment submission 1.5-2s

**Red Zone (Performance Issue):**
- Response time (P95) > 800ms
- Error rate > 1%
- Success rate < 99%
- Assessment submission > 2s

---

## Troubleshooting Load Test Issues

### Issue 1: High Error Rate

**Symptoms:**
- Error rate > 0.5%
- 500 errors from API

**Investigation:**
```bash
# Check application logs
kubectl logs deployment/api-server -f

# Check database connections
SELECT count(*) FROM pg_stat_activity WHERE state = 'active';

# Check resource usage
kubectl top nodes
kubectl top pods
```

**Solutions:**
1. Increase database connection pool size
2. Optimize slow queries (add indexes)
3. Increase API server resources
4. Enable caching for read operations

### Issue 2: High Response Time

**Symptoms:**
- P95 response time > 500ms
- P99 response time > 1.5s

**Investigation:**
```bash
# Analyze slow queries
SELECT query, mean_time, calls
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;

# Check query execution plans
EXPLAIN ANALYZE SELECT ...;
```

**Solutions:**
1. Add database indexes
2. Optimize N+1 queries
3. Enable query caching
4. Scale database vertically

### Issue 3: Connection Pool Exhausted

**Symptoms:**
- "too many connections" errors
- Connection timeout errors

**Investigation:**
```bash
# Check connection usage
SELECT count(*) FROM pg_stat_activity;

# Show max connections
SHOW max_connections;
```

**Solutions:**
1. Enable connection pooling (PgBouncer)
2. Increase max_connections
3. Reduce connection timeouts
4. Implement connection reuse

---

## Best Practices

1. **Run Tests Regularly**
   - Weekly on staging environment
   - Before major deployments
   - After infrastructure changes

2. **Use Realistic Data**
   - Match production user distribution
   - Include edge cases
   - Test with production-scale data

3. **Monitor Infrastructure**
   - Database CPU/memory during test
   - API server resource usage
   - Network bandwidth

4. **Document Results**
   - Store test results for comparison
   - Track performance trends
   - Identify regression early

5. **Gradual Ramp-Up**
   - Don't jump to 1,000 users immediately
   - Start with 100, then 500, then 1,000
   - Identify bottlenecks at each level

6. **Test on Staging**
   - Never run intensive load tests on production
   - Use staging environment that mirrors production
   - Backup staging database before testing

---

## References

- [Artillery.io Documentation](https://artillery.io/)
- [K6 Documentation](https://k6.io/docs/)
- [PostgreSQL Performance Tuning](https://wiki.postgresql.org/wiki/Performance_Optimization)
- [Vercel Scaling Guide](https://vercel.com/docs/concepts/limits/overview)

---

## Support

For load testing questions or issues:
- File GitHub issue: https://github.com/your-org/ai-made-for-all/issues
- Check docs: https://github.com/your-org/ai-made-for-all/wiki
- Contact DevOps: devops@your-org.com
