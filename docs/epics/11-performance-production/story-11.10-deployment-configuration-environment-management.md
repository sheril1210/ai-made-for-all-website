# Story 11.10: Deployment Configuration & Environment Management

**Epic:** Epic 11 - Performance & Production Readiness

As a **developer**,
I want **proper environment configuration for staging and production**,
So that **deployments are secure and reproducible** (AR16).

**Acceptance Criteria:**

**Given** The platform has multiple environments
**When** Deployments occur
**Then** The following configuration management exists:

**Environment Variables (AR16):**

**`.env.example`** (checked into Git):
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Sentry
NEXT_PUBLIC_SENTRY_DSN=https://your-sentry-dsn
SENTRY_AUTH_TOKEN=your-sentry-auth-token

# Vercel
VERCEL_URL=auto-injected-by-vercel

# Rate Limiting (Upstash Redis)
UPSTASH_REDIS_REST_URL=your-redis-url
UPSTASH_REDIS_REST_TOKEN=your-redis-token

# Email (Optional)
RESEND_API_KEY=your-resend-key
```

**Vercel Environment Variables:**
- Staging: Use separate Supabase project (staging database)
- Production: Production Supabase project
- Secrets stored in Vercel dashboard (not in code)

**`.env.local`** (NOT checked into Git, in `.gitignore`):
```
# Developer local environment
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=local-anon-key
```

**Deployment Environments:**

**1. Development (Local):**
- `npm run dev`
- Local Supabase instance (optional: `npx supabase start`)
- Local database with seed data

**2. Staging:**
- Branch: `develop`
- URL: `https://staging.ai-made-for-all.com` (Vercel preview)
- Supabase: Staging project (separate from production)
- Use for QA testing, stakeholder demos

**3. Production:**
- Branch: `main`
- URL: `https://ai-made-for-all.com`
- Supabase: Production project
- Monitored 24/7

**And** Configuration validation:
```javascript
// lib/env.ts
import { z } from 'zod';

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  NEXT_PUBLIC_SENTRY_DSN: z.string().url().optional(),
});

export const env = envSchema.parse(process.env);
```

**And** Secrets rotation:
- API keys rotated quarterly
- Supabase service role key rotated annually
- Documented procedure in `docs/security.md`

---

## Technical Implementation Overview

**Note:** This story implements backend/infrastructure enhancements for production readiness rather than user-facing UI components.

**Key Technical Aspects:**
- Environment variable management with separate configurations for development, staging, and production
- Zod schema validation ensuring all required environment variables are present at startup
- Vercel Environment Variables securely storing production secrets outside version control
- Separate Supabase projects for staging and production environments preventing data cross-contamination
- .env.example template documenting all required configuration without exposing secrets
- Local development support with optional local Supabase instance

**Integration Points:**
- Developers can quickly set up local environments using documented .env.example template
- Staging environment provides safe testing space before production deployments
- Configuration errors caught at build time through Zod validation preventing runtime failures
- Secrets rotation procedures ensure long-term security without downtime
- Multiple environments enable parallel development, QA testing, and production operations
- Environment-specific configurations ensure appropriate resources and API keys per deployment

---
