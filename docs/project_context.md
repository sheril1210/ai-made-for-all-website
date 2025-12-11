---
project_name: 'ai-made-for-all'
user_name: 'John'
date: '2025-12-11'
sections_completed: ['technology_stack', 'language_rules', 'framework_rules', 'testing_rules', 'code_quality', 'workflow_rules', 'critical_rules']
status: 'complete'
rule_count: 161
optimized_for_llm: true
---

# Project Context for AI Agents

_This file contains critical rules and patterns that AI agents must follow when implementing code in this project. Focus on unobvious details that agents might otherwise miss._

**⚠️ CRITICAL:** This is an EdTech platform with COPPA/FERPA compliance requirements. All implementations must support regulatory compliance, multi-role access control, and audit logging.

---

## Technology Stack & Versions

**Core Framework:**
- **Next.js:** App Router (latest) - Use `create-next-app@latest` for initialization
- **React:** 18+ (Server Components + Client Components)
- **TypeScript:** 5.x with strict mode enabled

**Backend:**
- **Supabase:** Latest (PostgreSQL, Auth, Storage, Edge Functions)
- **Database:** PostgreSQL with Row Level Security (RLS) - **NEVER bypass RLS**
- **Authentication:** Supabase Auth (JWT-based) - **NOT NextAuth**

**State Management:**
- **React Query (TanStack Query):** Latest - For authenticated dashboard data
- **React Server Components:** Default for public content and course pages
- **React Context:** Minimal use - Only for UI state (theme, sidebar), NOT server data

**Styling:**
- **Tailwind CSS:** Latest - Utility-first CSS
- **shadcn/ui:** Accessible component library - Use for all UI components

**Validation:**
- **Zod:** Latest - Type-safe schema validation (client + server)

**Deployment:**
- **Vercel:** Frontend deployment (SSR/SSG/SPA)
- **Supabase:** Backend infrastructure (database, auth, storage)

**Monitoring:**
- **Sentry:** Error tracking and performance monitoring
- **Vercel Analytics:** Core Web Vitals tracking

**CI/CD:**
- **GitHub Actions:** Automated testing and deployment

**⚠️ Version Constraints:**
- Next.js App Router requires React 18+
- Supabase client libraries must match Supabase project version
- TypeScript strict mode is mandatory (no `any` types without explicit justification)

---

## Critical Implementation Rules

### Language-Specific Rules (TypeScript/JavaScript)

**TypeScript Configuration:**
- ✅ **Strict mode enabled** - No implicit `any`, strict null checks
- ✅ **Use explicit types** - Avoid type inference for complex types
- ✅ **Generate types from Supabase** - Use `supabase gen types typescript` for database types
- ✅ **Import types explicitly** - `import type { User } from '@/types'` for type-only imports

**Import/Export Patterns:**
- ✅ **Use path aliases** - `@/components`, `@/lib`, `@/types` (configured in `tsconfig.json`)
- ✅ **Named exports preferred** - Use named exports for components and utilities
- ✅ **Default exports for pages** - Next.js pages use default exports
- ✅ **Barrel exports** - Use `index.ts` files for re-exports in feature directories

**Async/Await Patterns:**
- ✅ **Always use async/await** - No raw Promises or `.then()` chains
- ✅ **Error handling required** - All async operations must have try/catch
- ✅ **Server Actions use 'use server'** - Must be at top of file or function

**Error Handling:**
- ✅ **Structured errors only** - Use error code constants from `constants/error-codes.ts`
- ✅ **Never throw raw strings** - Always throw Error objects or structured error responses
- ✅ **Log all errors** - Use `lib/logger.ts` for structured logging

**Type Safety:**
- ❌ **NEVER use `any`** - Use `unknown` if type is truly unknown, then narrow
- ❌ **NEVER use `@ts-ignore`** - Fix type errors properly
- ✅ **Validate with Zod** - All external data (API requests, form inputs) must be validated

### Framework-Specific Rules (Next.js App Router)

**Server Components (Default):**
- ✅ **Default to Server Components** - No `'use client'` unless interactivity needed
- ✅ **Direct data fetching** - Fetch data directly in Server Components (no hooks)
- ✅ **No client-side state** - Server Components cannot use useState, useEffect, etc.
- ✅ **SEO-optimized** - Use Server Components for all public content

**Client Components:**
- ✅ **Mark explicitly** - Must have `'use client'` directive at top of file
- ✅ **Minimize client components** - Only use when interactivity required (forms, dashboards, Q&A)
- ✅ **Isolate to leaf nodes** - Keep client components at component tree leaves when possible

**Route Groups:**
- ✅ **Use route groups** - `(auth)`, `(dashboard)`, `(public)` for organization
- ✅ **Route groups don't affect URLs** - Parentheses are for organization only

**API Routes:**
- ✅ **RESTful conventions** - Plural resources: `/api/users`, `/api/courses`
- ✅ **Route handlers** - Use `route.ts` files in `app/api/` directory
- ✅ **HTTP methods** - Export `GET`, `POST`, `PATCH`, `DELETE` functions
- ✅ **Structured responses** - Always use success/error response format

**Server Actions:**
- ✅ **'use server' directive** - Required at top of file or function
- ✅ **Revalidate paths** - Use `revalidatePath()` after mutations
- ✅ **Type-safe** - Use TypeScript for all Server Action parameters and returns

**Middleware:**
- ✅ **Route protection** - Use `app/middleware.ts` for authentication checks
- ✅ **Role-based routing** - Redirect based on user role in middleware
- ✅ **Supabase Auth Helpers** - Use `@supabase/auth-helpers-nextjs` for session management

**File Naming:**
- ✅ **Routes:** kebab-case - `student-dashboard/page.tsx`
- ✅ **Components:** PascalCase - `UserCard.tsx`
- ✅ **Utilities:** camelCase - `userService.ts`
- ✅ **API routes:** `route.ts` in kebab-case folders - `app/api/users/route.ts`

### Supabase & Database Rules

**RLS (Row Level Security) - CRITICAL:**
- ✅ **ALWAYS use RLS** - Never bypass RLS policies, always use Supabase client
- ✅ **Never direct SQL** - No raw SQL queries, use Supabase client methods
- ✅ **Auth context in policies** - Use `auth.uid()` and `auth.jwt()` in RLS policies
- ✅ **Test RLS policies** - Verify policies work for each role before deploying

**Database Naming:**
- ✅ **snake_case ONLY** - Tables, columns, indexes, constraints use snake_case
- ❌ **NEVER camelCase in PostgreSQL** - Causes quoting issues and tooling problems
- ✅ **TypeScript mapping** - Supabase client automatically maps snake_case to camelCase

**Query Patterns:**
- ✅ **Use Supabase client** - `createClient()` from `@/lib/supabase/server` or `@/lib/supabase/client`
- ✅ **Type-safe queries** - Use generated types from `supabase gen types typescript`
- ✅ **RLS enforced** - All queries automatically respect RLS policies

**Mutations:**
- ✅ **Validate before insert** - Use Zod schemas before database operations
- ✅ **RLS for writes** - RLS policies enforce write permissions
- ✅ **Soft deletes** - Use `deleted_at` column, never hard delete for compliance

**Parent-Child Relationships:**
- ✅ **Use relationship tables** - `parent_child_links`, `teacher_students` tables
- ✅ **RLS on relationships** - Policies check relationship tables for access
- ✅ **Verify relationships** - Always verify parent-child or teacher-student links exist

### Testing Rules

**Test Organization:**
- ✅ **Co-located tests** - `Component.test.tsx` next to `Component.tsx`
- ✅ **Test file naming** - `.test.ts` or `.test.tsx` suffix
- ✅ **E2E tests** - Place in `tests/e2e/` directory

**Test Structure:**
- ✅ **Arrange-Act-Assert** - Follow AAA pattern in all tests
- ✅ **Descriptive test names** - `it('should display error when email is invalid')`
- ✅ **Mock Supabase** - Use `tests/__mocks__/supabase.ts` for Supabase mocking

**Test Coverage:**
- ✅ **Test RLS policies** - Verify policies work for each role
- ✅ **Test error handling** - Test all error code paths
- ✅ **Test validation** - Test Zod schema validation

**Integration vs Unit:**
- ✅ **Unit tests** - Test components and utilities in isolation
- ✅ **Integration tests** - Test API routes with Supabase (use test database)
- ✅ **E2E tests** - Test complete user flows (Playwright)

### Code Quality & Style Rules

**Naming Conventions (MANDATORY):**
- ✅ **Database:** snake_case - `users`, `user_id`, `created_at`
- ✅ **API Routes:** Plural REST - `/api/users`, `/api/courses`
- ✅ **Components:** PascalCase - `UserCard.tsx`
- ✅ **Functions/Variables:** camelCase - `getUserProgress()`, `userId`
- ✅ **Constants:** UPPER_CASE - `MAX_ATTEMPTS`, `DEFAULT_PAGE_SIZE`
- ✅ **Types/Interfaces:** PascalCase - `User`, `Course`

**File Organization:**
- ✅ **Components:** `src/components/` organized by domain/feature
- ✅ **API Routes:** `src/app/api/` organized by resource
- ✅ **Utilities:** `src/lib/` organized by purpose (supabase, api, validation, utils)
- ✅ **Types:** `src/types/` - Centralized type definitions
- ✅ **Hooks:** `src/hooks/` - Custom React hooks

**Linting/Formatting:**
- ✅ **ESLint rules enforced** - No warnings or errors allowed
- ✅ **Prettier formatting** - Auto-format on save
- ✅ **TypeScript strict** - No type errors allowed

**Documentation:**
- ✅ **JSDoc for complex functions** - Document parameters and return types
- ✅ **Comments for business logic** - Explain "why" not "what"
- ✅ **README updates** - Update README when adding major features

### Development Workflow Rules

**Git Patterns:**
- ✅ **Branch naming:** `feature/`, `fix/`, `refactor/` prefixes
- ✅ **Commit messages:** Conventional commits format
- ✅ **PR requirements:** All tests pass, no lint errors, architecture compliance

**Environment Variables:**
- ✅ **Use `.env.local`** - For local development (gitignored)
- ✅ **Use `.env.example`** - Document required variables (committed)
- ✅ **Prefix client vars** - `NEXT_PUBLIC_` for client-side variables

**Supabase Migrations:**
- ✅ **Version control migrations** - All migrations in `supabase/migrations/`
- ✅ **Test migrations** - Test in local Supabase before production
- ✅ **RLS policies in migrations** - Define policies in migration files

**Deployment:**
- ✅ **Vercel automatic** - Deploy on push to main branch
- ✅ **Supabase migrations** - Run migrations via Supabase CLI or dashboard
- ✅ **Environment variables** - Configure in Vercel dashboard

### Critical Don't-Miss Rules

**Compliance (COPPA/FERPA) - MANDATORY:**
- ❌ **NEVER bypass age verification** - All student accounts must verify age
- ❌ **NEVER skip parental consent** - Required for students under 13
- ❌ **NEVER log sensitive data** - No passwords, full request/response bodies in logs
- ✅ **ALWAYS use RLS** - RLS policies enforce data access at database level
- ✅ **ALWAYS audit log** - Log all data access for compliance audit trail
- ✅ **ALWAYS minimize data** - Only collect data necessary for educational purposes (<13)

**Security:**
- ❌ **NEVER bypass RLS** - Always use Supabase client, never direct database access
- ❌ **NEVER trust client input** - Validate all inputs with Zod (client + server)
- ❌ **NEVER expose service role key** - Only use anon key in client code
- ✅ **ALWAYS sanitize user content** - Sanitize Q&A posts, assessments before storage
- ✅ **ALWAYS use HTTPS** - All API calls must use HTTPS
- ✅ **ALWAYS hash passwords** - Supabase Auth handles this, never store plain passwords

**Data Access:**
- ❌ **NEVER filter in application code** - RLS policies handle filtering, not application logic
- ❌ **NEVER assume user role** - Always check role from `auth.jwt()` or user record
- ✅ **ALWAYS verify relationships** - Check parent-child or teacher-student links exist
- ✅ **ALWAYS use type-safe queries** - Use generated Supabase types

**State Management:**
- ❌ **NEVER use Context for server data** - React Context only for UI state
- ❌ **NEVER mutate state directly** - Always use immutable updates
- ✅ **ALWAYS use Server Components** - Default to Server Components for public content
- ✅ **ALWAYS use React Query** - For authenticated dashboard data with polling

**Error Handling:**
- ❌ **NEVER throw raw strings** - Always use structured error responses
- ❌ **NEVER expose internal errors** - Map to user-friendly messages
- ✅ **ALWAYS use error codes** - Use constants from `constants/error-codes.ts`
- ✅ **ALWAYS log errors** - Use structured logging with Sentry

**Performance:**
- ❌ **NEVER block rendering** - Use Suspense boundaries for async Server Components
- ❌ **NEVER load all data upfront** - Use lazy loading and code splitting
- ✅ **ALWAYS optimize images** - Use Next.js Image component
- ✅ **ALWAYS use caching** - Next.js caching for public, React Query for authenticated

**Accessibility (WCAG 2.1 AA):**
- ❌ **NEVER skip keyboard navigation** - All interactive elements must be keyboard accessible
- ❌ **NEVER skip captions** - All videos must have captions
- ✅ **ALWAYS use shadcn/ui** - Components are built with accessibility in mind
- ✅ **ALWAYS test with screen readers** - Verify accessibility before deployment

**API Patterns:**
- ❌ **NEVER use tRPC** - Use REST API only (compliance and scalability reasons)
- ❌ **NEVER skip validation** - All API requests must be validated with Zod
- ✅ **ALWAYS use structured responses** - Success/error response format required
- ✅ **ALWAYS use proper HTTP status codes** - 200, 201, 400, 401, 403, 404, 500

**Database Patterns:**
- ❌ **NEVER use camelCase in PostgreSQL** - snake_case only (causes quoting issues)
- ❌ **NEVER hard delete** - Use soft deletes (`deleted_at`) for compliance audit
- ❌ **NEVER skip RLS policies** - Every table must have RLS policies
- ✅ **ALWAYS use migrations** - Never modify database schema directly

**Component Patterns:**
- ❌ **NEVER mix Server and Client** - Keep clear separation
- ❌ **NEVER use client hooks in Server Components** - useState, useEffect, etc. only in Client Components
- ✅ **ALWAYS mark Client Components** - Use `'use client'` directive
- ✅ **ALWAYS use shadcn/ui** - For all UI components (accessibility built-in)

---

## Quick Reference: Common Patterns

**Creating a New API Route:**
```typescript
// app/api/users/route.ts
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'
import { CreateUserRequestSchema } from '@/lib/validation/api/users'

export async function GET() {
  const supabase = createClient()
  // RLS automatically filters based on user role
  const { data, error } = await supabase.from('users').select('*')
  // ... handle response
}

export async function POST(request: Request) {
  const body = await request.json()
  const validated = CreateUserRequestSchema.parse(body) // Zod validation
  const supabase = createClient()
  // ... create user with RLS enforcement
}
```

**Creating a Server Component:**
```typescript
// app/courses/page.tsx (no 'use client' - Server Component)
import { createClient } from '@/lib/supabase/server'

export default async function CoursesPage() {
  const supabase = createClient()
  const { data: courses } = await supabase.from('courses').select('*')
  // ... render courses
}
```

**Creating a Client Component with React Query:**
```typescript
// components/dashboard/ProgressCard.tsx
'use client' // Required for Client Component

import { useQuery } from '@tanstack/react-query'

export function ProgressCard({ userId }: { userId: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ['user-progress', userId],
    queryFn: () => fetchUserProgress(userId),
    staleTime: 30000,
    refetchInterval: 60000, // Poll every 60 seconds (MVP)
  })
  // ... render progress
}
```

**Creating an RLS Policy:**
```sql
-- supabase/migrations/YYYYMMDDHHMMSS_rls_users.sql
CREATE POLICY "students_own_data"
ON users FOR SELECT
USING (auth.uid() = id);
```

**Error Handling Pattern:**
```typescript
// lib/utils/errors.ts
export function handleApiError(error: unknown) {
  if (error instanceof z.ZodError) {
    return {
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request data',
        details: error.errors,
        timestamp: new Date().toISOString(),
      },
    }
  }
  // ... handle other errors
}
```

---

## Usage Guidelines

**For AI Agents:**
- ✅ **Read this file before implementing any code** - All rules must be followed exactly
- ✅ **Follow ALL rules exactly as documented** - No exceptions without explicit approval
- ✅ **When in doubt, prefer the more restrictive option** - Safety and compliance first
- ✅ **Update this file if new patterns emerge** - Keep context current and accurate
- ✅ **Reference `docs/architecture.md`** - For complete architectural decisions and patterns

**For Humans:**
- ✅ **Keep this file lean and focused on agent needs** - Remove obvious rules over time
- ✅ **Update when technology stack changes** - Keep versions and patterns current
- ✅ **Review quarterly for outdated rules** - Remove rules that become standard practice
- ✅ **Add rules when new anti-patterns emerge** - Document lessons learned from implementation

**Key Principles:**
- This file focuses on **unobvious rules** that prevent implementation mistakes
- Rules are **specific and actionable** - No vague guidance
- Content is **optimized for LLM context efficiency** - Lean and scannable
- Compliance requirements (COPPA/FERPA) are **mandatory** - Never bypass

---

**Remember:** When in doubt, refer to `docs/architecture.md` for complete architectural decisions and patterns. This project context file focuses on the unobvious rules that prevent implementation mistakes.

**Last Updated:** 2025-12-11
