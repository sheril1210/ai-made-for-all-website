# Scalability & Load Testing Guide
# Story 11.8: Performance & Production Readiness

This guide outlines how to perform scalability and load testing for the AI Made For All platform to ensure it meets the following targets:
- 1,000 Concurrent Users (NFR25)
- 1,500 Concurrent Users (Peak - NFR30)
- API Response Time < 500ms (P95)
- Error Rate < 0.5% (NFR32)

## 1. Tools

- **Artillery**: Main API load testing tool.
- **k6**: High-concurrency load testing (alternative).
- **Playwright**: Browser-level UI responsiveness testing under load.

## 2. Load Testing Scenarios

### Scenario 1: Dashboard Load
- **Target**: 1,000 concurrent users.
- **Flow**: Login -> Load Dashboard -> Fetch Analytics.
- **File**: `tests/load/artillery-dashboard.yml`

### Scenario 2: Assessment Submission
- **Target**: 100 students submitting simultaneously.
- **Flow**: Login -> Fetch Active Assessments -> Submit Responses.
- **Requirement**: Response time < 1.5s (NFR9).

### Scenario 3: Peak School Hours
- **Target**: 1,500 concurrent users (150% of target).
- **Flow**: Mixed traffic (Dashboard, Assessments, Teacher Management).

## 3. Running the Tests

### Artillery (API Load Testing)
To run the standard dashboard load test:
```bash
npm run test:load
```

To run the stress test (1,500 concurrent users):
```bash
npm run test:load:stress
```

### k6 (Concurrency Testing)
Make sure k6 is installed on your system (https://k6.io).
```bash
# Run locally
k6 run tests/load/k6-load-test.js

# Run with custom environment
k6 run -e BASE_URL=https://staging.ai-made-for-all.com tests/load/k6-load-test.js
```

### Playwright (Browser Performance)
Verify UI responsiveness while the load test is running:
```bash
npx playwright test tests/load/playwright-load.spec.ts
```

## 4. Performance Targets

| Metric | Target | Verification Tool |
|--------|--------|-------------------|
| Sustained Concurrency | 1,000 users | Artillery / k6 |
| Peak Concurrency | 1,500 users | Artillery / k6 |
| API Response Time (P95)| < 500ms | Artillery / k6 |
| DB Query Time (P95) | < 200ms | Supabase Logs / Sentry |
| Error Rate | < 0.5% | Artillery / k6 / Sentry |
| Assessment Submission | < 1.5s | Playwright / Artillery |

## 5. Scalability Strategy

1. **Horizontal Scaling**: API routes are deployed as Serverless/Edge Functions on Vercel, which auto-scale based on traffic.
2. **Connection Pooling**: Supabase uses built-in connection pooling (PgBouncer/Supabase Pooler) to handle 1,000+ concurrent database connections.
3. **CDN Optimization**: Static assets (images, fonts, scripts) are offloaded to Vercel/Supabase CDN with long-term caching to minimize backend load.
4. **Rate Limiting**: Critical endpoints are protected by Upstash Redis rate limiting to prevent individual users from overwhelming the system (Story 11.3).

---
*Note: Ensure you are testing against a non-production environment (e.g., staging) to avoid disrupting real users.*
