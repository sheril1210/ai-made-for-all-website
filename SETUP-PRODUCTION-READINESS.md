# Production Readiness Setup Guide

## Quick Start

Follow these steps to set up all production readiness features.

## 1. Security Hardening (Story 11.4)

### Step 1a: Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Add these security-related variables:

```
# Sentry Configuration
NEXT_PUBLIC_SENTRY_DSN=https://xxxxx@xxxxx.ingest.sentry.io/xxxxx
SENTRY_AUTH_TOKEN=your-sentry-auth-token
SENTRY_ORG=your-org-slug
SENTRY_PROJECT=your-project-slug

# Logging
LOG_LEVEL=info
ENABLE_DEBUG_LOGGING=false

# Security
NODE_ENV=production
```

### Step 1b: Test Security Headers

Start the dev server:

```bash
npm run dev
```

Check headers in browser DevTools (Network tab):

Expected headers:
- `Content-Security-Policy`
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Strict-Transport-Security`

### Step 1c: Test Authentication Middleware

Protected routes will redirect to login:
- /admin/* - Admin pages
- /dashboard/* - Dashboard pages
- /profile/* - User profile

## 2. Sentry Error Tracking (Story 11.5)

### Step 2a: Create Sentry Project

1. Sign up at https://sentry.io
2. Create a new Next.js project
3. Copy your DSN
4. Add to `.env.local`

### Step 2b: Configure Sentry

```bash
npm install @sentry/nextjs pino
```

Verify in these files:
- `sentry.client.config.ts` - Client setup
- `sentry.server.config.ts` - Server setup
- `src/lib/logger.ts` - Logging utility

### Step 2c: Test Error Capture

Create a test route to trigger an error:

```typescript
// src/app/api/test-error/route.ts
import { NextResponse } from 'next/server';
import * as Sentry from '@sentry/nextjs';

export async function GET() {
  try {
    throw new Error('Test error for Sentry');
  } catch (error) {
    Sentry.captureException(error);
    return NextResponse.json({ error: 'Test error captured' }, { status: 500 });
  }
}
```

### Step 2d: Test Health Check

```bash
curl http://localhost:3000/api/health
```

Expected response:

```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.456,
  "services": {
    "database": "up",
    "storage": "up",
    "api": "up"
  },
  "responseTime": 42
}
```

## 3. GitHub Actions CI/CD (Story 11.6)

### Step 3a: Configure GitHub Secrets

1. Go to repository Settings > Secrets and variables > Actions
2. Add these secrets:

```
VERCEL_TOKEN         - from Vercel account settings
VERCEL_ORG_ID        - from Vercel team settings
VERCEL_PROJECT_ID    - from Vercel project settings
SENTRY_AUTH_TOKEN    - from Sentry organization settings
SENTRY_ORG           - your Sentry organization slug
SENTRY_PROJECT       - your Sentry project slug
```

### Step 3b: Verify Workflows

Workflows are in `.github/workflows/`:

1. **ci.yml** - Main CI/CD pipeline
   - Runs on: Pull requests and pushes to main/develop
   - Tests: lint, type-check, unit tests, a11y tests

2. **lighthouse.yml** - Performance testing
   - Runs on: Pull requests and main branch
   - Measures: Performance, Accessibility, Best Practices, SEO

3. **security.yml** - Security scanning
   - Runs on: Schedule (weekly), manual trigger
   - Checks: npm audit, CodeQL, TruffleHog

### Step 3c: Enable Branch Protection

For `main` branch:

1. Settings > Branches > Add rule
2. Set branch name to `main`
3. Enable:
   - Require status checks to pass
   - Require code review approvals
   - Dismiss stale pull request approvals
   - Require linear history

### Step 3d: Test Locally Before Push

```bash
# Run all checks
npm run lint
npm run type-check
npm run test
npm run test:a11y
npm run build

# Fix issues
npm run lint --fix
npm run test -- --coverage
```

### Step 3e: Create Test PR

1. Create a feature branch
2. Make a small change
3. Push and create PR
4. Watch GitHub Actions run tests
5. Review results before merging

## 4. Ongoing Maintenance

### Daily
- Monitor GitHub Actions logs for failures
- Review Sentry for new errors

### Weekly
- Review security alerts
- Check performance metrics
- Update dependencies: `npm update`

### Monthly
- Run full security audit: `npm audit`
- Fix vulnerabilities
- Review logs for patterns

### Quarterly
- Security assessment
- Performance baseline review
- Compliance verification

## Troubleshooting

### Security Headers Not Showing

Check `next.config.js` for CSP configuration. Rebuild and restart:

```bash
npm run build
npm run start
```

### Sentry Not Capturing Errors

1. Verify DSN in `.env.local`
2. Check browser console for errors
3. Verify Sentry project exists
4. Check Sentry organization permissions

### GitHub Actions Failing

1. View detailed logs in Actions tab
2. Run failing check locally first
3. Fix code and push again
4. Check for missing secrets

### Health Check Failing

1. Verify Supabase credentials
2. Check database and storage connectivity
3. Review Sentry logs for errors
4. Check network connectivity

## Next Steps

After completing all setup:

1. Deploy staging version to Vercel
2. Test in staging environment
3. Create PR to main branch
4. Review CI/CD results
5. Merge and auto-deploy to production

## Resources

- Sentry Docs: https://docs.sentry.io/platforms/javascript/guides/nextjs/
- GitHub Actions: https://docs.github.com/en/actions
- Vercel Deployment: https://vercel.com/docs
- Next.js Security: https://nextjs.org/docs/advanced-features/security-headers
- OWASP Top 10: https://owasp.org/Top10/
