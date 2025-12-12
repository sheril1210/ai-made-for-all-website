# Deployment Configuration & Environment Management

**Story 11.10: Deployment Configuration & Environment Management**

## Overview

This document describes the multi-environment deployment strategy for AI Made For All. We support three distinct environments with separate configurations:

1. **Development (Local)** - Local development with optional local Supabase
2. **Staging** - Pre-production testing via Vercel preview deployments
3. **Production** - Live application with 99.5% uptime SLA

## Environment Variables

### Required Variables (All Environments)

All the following variables are required for the application to start:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key  # Server-side only!
```

### Optional Variables (With Defaults)

```env
# Sentry Error Tracking
NEXT_PUBLIC_SENTRY_DSN=https://your-sentry-dsn
SENTRY_AUTH_TOKEN=your-auth-token

# Rate Limiting (Upstash Redis)
UPSTASH_REDIS_REST_URL=your-redis-url
UPSTASH_REDIS_REST_TOKEN=your-token

# Email Service (Resend)
RESEND_API_KEY=your-api-key

# Logging
LOG_LEVEL=info  # debug, info, warn, error
ENABLE_DEBUG_LOGGING=false
```

### Environment Detection

The application detects the current environment via:

1. `NODE_ENV` environment variable (primary)
2. `VERCEL_ENV` environment variable (in Vercel deployments)

## Development Environment

### Local Setup

1. **Copy environment template:**
   ```bash
   cp .env.example .env.local
   ```

2. **Fill in your local values:**
   - Create a Supabase project or use local Supabase
   - Update `.env.local` with your credentials
   - **DO NOT commit `.env.local`** - it's in `.gitignore`

3. **Optional: Start local Supabase**
   ```bash
   # Requires Supabase CLI
   npx supabase start

   # This starts:
   # - PostgreSQL database on localhost:5432
   # - Supabase Studio on localhost:54321
   # - API server on localhost:8000
   ```

4. **Run development server:**
   ```bash
   npm run dev
   ```

### Local .env.local Example

```env
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=local-anon-key-development
SUPABASE_SERVICE_ROLE_KEY=local-service-role-key
NODE_ENV=development
LOG_LEVEL=debug
ENABLE_DEBUG_LOGGING=true
```

## Staging Environment

### Configuration

- **Branch:** `develop`
- **URL:** `https://staging.ai-made-for-all.com` (Vercel preview)
- **Database:** Separate staging Supabase project
- **Monitoring:** Full monitoring enabled (Sentry, uptime checks)
- **Purpose:** QA testing, stakeholder demos, final verification before production

### Vercel Configuration

In Vercel project settings, set environment variables for `preview` deployments:

```
Branch Pattern: develop

Environment Variables:
  NODE_ENV=staging
  NEXT_PUBLIC_SUPABASE_URL=<staging-supabase-url>
  NEXT_PUBLIC_SUPABASE_ANON_KEY=<staging-anon-key>
  SUPABASE_SERVICE_ROLE_KEY=<staging-service-role-key>
  NEXT_PUBLIC_SENTRY_DSN=<sentry-dsn>
  SENTRY_AUTH_TOKEN=<token>
  UPSTASH_REDIS_REST_URL=<staging-redis-url>
  UPSTASH_REDIS_REST_TOKEN=<token>
```

### Deployment Process

1. Push to `develop` branch
2. Vercel automatically deploys to staging environment
3. Run full QA test suite
4. Review in staging environment
5. If approved, create PR to merge into `main`

## Production Environment

### Configuration

- **Branch:** `main`
- **URL:** `https://ai-made-for-all.com`
- **Database:** Production Supabase project
- **Monitoring:** 24/7 uptime monitoring, Sentry alerts
- **Uptime SLA:** 99.5% during peak hours (8 AM - 3 PM)
- **Status Page:** `https://status.ai-made-for-all.com` (optional)

### Vercel Configuration

In Vercel project settings, set environment variables for `production` deployments:

```
Branch Pattern: main

Environment Variables:
  NODE_ENV=production
  NEXT_PUBLIC_SUPABASE_URL=<production-supabase-url>
  NEXT_PUBLIC_SUPABASE_ANON_KEY=<production-anon-key>
  SUPABASE_SERVICE_ROLE_KEY=<production-service-role-key>
  NEXT_PUBLIC_SENTRY_DSN=<sentry-dsn>
  SENTRY_AUTH_TOKEN=<token>
  UPSTASH_REDIS_REST_URL=<production-redis-url>
  UPSTASH_REDIS_REST_TOKEN=<token>
```

### Deployment Process

1. All changes must pass staging environment
2. Create pull request from `develop` to `main`
3. Require code review approval
4. Run production health checks
5. Deploy to production via Vercel
6. Monitor uptime and error rates for 1 hour post-deployment

## Configuration Validation

### Validation at Startup

The application uses Zod schema validation in `src/lib/env.ts` to validate all environment variables at startup:

```typescript
import { env } from '@/lib/env';

// This automatically validates environment on module load
// Throws error immediately if any required variable is missing
```

**Validation includes:**
- Required variables are present
- URL variables are valid URLs
- String variables have minimum length
- Environment is a known value (development, staging, production)

### Validation Errors

If validation fails, you'll see output like:

```
Environment validation failed:
  - NEXT_PUBLIC_SUPABASE_URL: Invalid url
  - SUPABASE_SERVICE_ROLE_KEY: String must contain at least 1 character(s)

Failed to validate environment variables. Please check your .env configuration.
```

### Debugging Configuration

Enable debug logging to see configuration status:

```env
LOG_LEVEL=debug
ENABLE_DEBUG_LOGGING=true
```

Then check server logs:

```
Configuration Status:
  Environment: development
  Vercel Env: not-set
  Deployment URL: http://localhost:3000
  Sentry Configured: false
  Rate Limiting Configured: false
  Email Service Configured: false
```

## Secrets Rotation

See [docs/secrets-rotation.md](./secrets-rotation.md) for detailed procedures on rotating API keys and secrets.

**Quick reference:**
- Supabase anon key: Rotate quarterly or on suspected compromise
- Supabase service role key: Rotate annually
- Sentry auth token: Rotate quarterly
- Vercel token: Rotate quarterly
- Redis token: Rotate quarterly
- Resend API key: Rotate quarterly

## Accessing Secrets

### In Vercel Dashboard

1. Go to Vercel project settings
2. Click "Environment Variables"
3. Edit the variable for the appropriate environment
4. Test in staging before deploying to production

### In Supabase Dashboard

1. Go to Project Settings
2. Click "API" tab
3. Copy the necessary keys
4. Update in Vercel environment variables

### For Local Development

Edit `.env.local` directly (not committed to Git)

## Environment-Specific Features

### Development
- Debug logging enabled
- Lower rate limits (or disabled)
- All optional services optional
- Hot reload enabled

### Staging
- Full monitoring enabled
- Sentry error tracking
- Rate limiting enabled
- Email service testing

### Production
- Error monitoring and alerting
- Rate limiting enforced
- Email service enabled
- Health checks every 5 minutes
- Automated incident response

## Vercel Integration

### Auto-Injected Variables

Vercel automatically provides these variables:

```
VERCEL_URL=<project-id>.vercel.app  # Preview URL
VERCEL_ENV=development|preview|production
VERCEL_GIT_COMMIT_SHA=<commit-hash>
VERCEL_GIT_BRANCH=<branch-name>
```

Use these via `src/lib/env.ts` helper functions:

```typescript
import { getDeploymentUrl, isProduction, isStaging } from '@/lib/env';

// Get the current URL
const url = getDeploymentUrl();

// Check environment
if (isProduction()) {
  // Production-only logic
}
```

## Troubleshooting

### "Failed to validate environment variables"

**Solution:** Check that all required variables are set in `.env.local` or Vercel dashboard.

```bash
# Check required variables
grep "^[A-Z_]*=" .env.local
```

### Wrong environment detected

**Solution:** Check `NODE_ENV` environment variable.

```bash
# View current environment
echo $NODE_ENV

# Or in Node
node -e "console.log(process.env.NODE_ENV)"
```

### "Cannot find module '@/lib/env'"

**Solution:** Ensure `src/lib/env.ts` is created and build is run.

```bash
npm run build
npm run dev
```

### Different behavior in staging vs. local

**Solution:** Compare environment variables between local and Vercel dashboard.

```bash
# View local variables
cat .env.local

# View Vercel variables
# Go to Vercel dashboard > Project Settings > Environment Variables
```

## References

- Story 11.10: Deployment Configuration & Environment Management
- Story 11.11: Uptime Monitoring & Incident Response (related monitoring)
- Story 11.5: Monitoring, Logging & Error Tracking
- [Vercel Environment Variables](https://vercel.com/docs/projects/environment-variables)
- [Supabase Configuration](https://supabase.com/docs/guides/auth/auth-helpers/nextjs)
- [Zod Schema Validation](https://zod.dev)
