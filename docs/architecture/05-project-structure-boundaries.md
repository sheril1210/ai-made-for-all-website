# Project Structure & Boundaries

### Complete Project Directory Structure

```
ai-made-for-all/
├── README.md                          # Project documentation
├── package.json                       # Dependencies and scripts
├── package-lock.json                  # Lock file
├── next.config.js                     # Next.js configuration
├── tailwind.config.ts                 # Tailwind CSS configuration
├── tsconfig.json                      # TypeScript configuration
├── .env.local                         # Local environment variables (gitignored)
├── .env.example                       # Example environment variables
├── .gitignore                         # Git ignore rules
├── .eslintrc.json                     # ESLint configuration
├── .prettierrc                        # Prettier configuration
├── .github/                           # GitHub configuration
│   └── workflows/
│       └── ci.yml                     # CI/CD pipeline
├── supabase/                          # Supabase configuration
│   ├── config.toml                    # Supabase project config
│   ├── migrations/                    # Database migrations
│   │   ├── 20241211000001_initial_schema.sql
│   │   ├── 20241211000002_rls_policies.sql
│   │   └── ...
│   └── seed.sql                       # Seed data (optional)
├── src/                               # Source code (Next.js App Router)
│   ├── app/                           # Next.js App Router
│   │   ├── layout.tsx                 # Root layout
│   │   ├── page.tsx                   # Home page (public)
│   │   ├── globals.css                # Global styles
│   │   ├── (auth)/                    # Auth route group
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── register/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   ├── (dashboard)/               # Dashboard route group
│   │   │   ├── student-dashboard/
│   │   │   │   ├── page.tsx
│   │   │   │   └── layout.tsx
│   │   │   ├── teacher-dashboard/
│   │   │   │   ├── page.tsx
│   │   │   │   └── layout.tsx
│   │   │   ├── parent-dashboard/
│   │   │   │   ├── page.tsx
│   │   │   │   └── layout.tsx
│   │   │   ├── professional-dashboard/
│   │   │   │   ├── page.tsx
│   │   │   │   └── layout.tsx
│   │   │   └── layout.tsx
│   │   ├── (public)/                  # Public route group
│   │   │   ├── courses/
│   │   │   │   ├── page.tsx           # Course catalog
│   │   │   │   └── [courseId]/
│   │   │   │       ├── page.tsx       # Course preview
│   │   │   │       └── layout.tsx
│   │   │   ├── about/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   ├── course/                    # Course content (authenticated)
│   │   │   └── [courseId]/
│   │   │       ├── page.tsx           # Course overview
│   │   │       ├── module/
│   │   │       │   └── [moduleId]/
│   │   │       │       ├── page.tsx   # Module content
│   │   │       │       └── assessment/
│   │   │       │           └── page.tsx
│   │   │       └── qa/
│   │   │           └── page.tsx       # Course Q&A
│   │   ├── api/                       # REST API routes
│   │   │   ├── users/
│   │   │   │   ├── route.ts           # GET /api/users, POST /api/users
│   │   │   │   └── [userId]/
│   │   │   │       └── route.ts       # GET /api/users/:id, PATCH, DELETE
│   │   │   ├── courses/
│   │   │   │   ├── route.ts           # GET /api/courses, POST /api/courses
│   │   │   │   ├── [courseId]/
│   │   │   │   │   ├── route.ts       # GET /api/courses/:id
│   │   │   │   │   ├── enroll/
│   │   │   │   │   │   └── route.ts   # POST /api/courses/:id/enroll
│   │   │   │   │   └── modules/
│   │   │   │   │       └── route.ts   # GET /api/courses/:id/modules
│   │   │   │   └── [courseId]/
│   │   │   ├── modules/
│   │   │   │   ├── route.ts
│   │   │   │   └── [moduleId]/
│   │   │   │       ├── route.ts
│   │   │   │       └── progress/
│   │   │   │           └── route.ts   # POST /api/modules/:id/progress
│   │   │   ├── assessments/
│   │   │   │   ├── route.ts
│   │   │   │   ├── [assessmentId]/
│   │   │   │   │   ├── route.ts
│   │   │   │   │   └── submit/
│   │   │   │   │       └── route.ts   # POST /api/assessments/:id/submit
│   │   │   │   └── review/
│   │   │   │       └── route.ts       # POST /api/assessments/review
│   │   │   ├── certificates/
│   │   │   │   ├── route.ts
│   │   │   │   └── [certificateId]/
│   │   │   │       └── route.ts
│   │   │   ├── qa/
│   │   │   │   ├── route.ts           # GET /api/qa, POST /api/qa
│   │   │   │   └── [postId]/
│   │   │   │       ├── route.ts
│   │   │   │       └── replies/
│   │   │   │           └── route.ts   # POST /api/qa/:id/replies
│   │   │   ├── progress/
│   │   │   │   ├── route.ts           # GET /api/progress
│   │   │   │   └── [userId]/
│   │   │   │       └── route.ts       # GET /api/progress/:userId
│   │   │   ├── analytics/
│   │   │   │   ├── route.ts           # GET /api/analytics
│   │   │   │   ├── students/
│   │   │   │   │   └── route.ts       # GET /api/analytics/students
│   │   │   │   └── classes/
│   │   │   │       └── route.ts       # GET /api/analytics/classes
│   │   │   ├── lesson-plans/
│   │   │   │   ├── route.ts           # GET /api/lesson-plans
│   │   │   │   └── [planId]/
│   │   │   │       └── route.ts
│   │   │   └── admin/                 # Admin API routes
│   │   │       ├── users/
│   │   │       │   └── route.ts
│   │   │       ├── courses/
│   │   │       │   └── route.ts
│   │   │       └── moderation/
│   │   │           └── route.ts       # POST /api/admin/moderation
│   │   ├── actions/                   # Server Actions
│   │   │   ├── course.ts              # Course-related actions
│   │   │   ├── assessment.ts          # Assessment actions
│   │   │   ├── enrollment.ts          # Enrollment actions
│   │   │   └── certificate.ts         # Certificate generation
│   │   └── middleware.ts             # Next.js middleware (auth, routing)
│   ├── components/                    # React components
│   │   ├── ui/                        # shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── skeleton.tsx
│   │   │   └── ...
│   │   ├── dashboard/                 # Dashboard components
│   │   │   ├── StudentDashboard.tsx
│   │   │   ├── TeacherDashboard.tsx
│   │   │   ├── ParentDashboard.tsx
│   │   │   ├── ProfessionalDashboard.tsx
│   │   │   ├── ProgressCard.tsx
│   │   │   ├── CertificateCard.tsx
│   │   │   └── AnalyticsWidget.tsx
│   │   ├── course/                    # Course-related components
│   │   │   ├── CourseCard.tsx
│   │   │   ├── CourseOverview.tsx
│   │   │   ├── ModuleViewer.tsx
│   │   │   ├── ModuleNavigation.tsx
│   │   │   ├── VideoPlayer.tsx
│   │   │   └── ContentViewer.tsx
│   │   ├── assessment/                 # Assessment components
│   │   │   ├── AssessmentForm.tsx
│   │   │   ├── MCQQuestion.tsx
│   │   │   ├── TextAnswer.tsx
│   │   │   ├── FileUpload.tsx
│   │   │   ├── AssessmentReview.tsx
│   │   │   └── AssessmentResults.tsx
│   │   ├── qa/                        # Q&A components
│   │   │   ├── QAPost.tsx
│   │   │   ├── QAThread.tsx
│   │   │   ├── QAReply.tsx
│   │   │   ├── QASearch.tsx
│   │   │   └── QAModeration.tsx
│   │   ├── auth/                      # Authentication components
│   │   │   ├── LoginForm.tsx
│   │   │   ├── RegisterForm.tsx
│   │   │   ├── RoleSelector.tsx
│   │   │   └── ParentConsentForm.tsx
│   │   ├── layout/                    # Layout components
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── Navigation.tsx
│   │   └── shared/                    # Shared components
│   │       ├── LoadingSpinner.tsx
│   │       ├── ErrorBoundary.tsx
│   │       ├── EmptyState.tsx
│   │       └── PageHeader.tsx
│   ├── lib/                           # Utility functions and services
│   │   ├── supabase/                  # Supabase client setup
│   │   │   ├── client.ts              # Browser client
│   │   │   ├── server.ts              # Server client
│   │   │   └── middleware.ts          # Middleware client
│   │   ├── api/                       # API client functions
│   │   │   ├── users.ts               # User API calls
│   │   │   ├── courses.ts             # Course API calls
│   │   │   ├── assessments.ts         # Assessment API calls
│   │   │   ├── progress.ts            # Progress API calls
│   │   │   ├── certificates.ts        # Certificate API calls
│   │   │   ├── qa.ts                  # Q&A API calls
│   │   │   └── analytics.ts           # Analytics API calls
│   │   ├── validation/                # Zod schemas
│   │   │   ├── schemas/               # Base domain schemas
│   │   │   │   ├── user.ts
│   │   │   │   ├── course.ts
│   │   │   │   ├── assessment.ts
│   │   │   │   └── qa.ts
│   │   │   ├── api/                   # API request/response schemas
│   │   │   │   ├── users.ts
│   │   │   │   ├── courses.ts
│   │   │   │   └── assessments.ts
│   │   │   └── forms/                 # Form schemas
│   │   │       ├── login.ts
│   │   │       ├── enrollment.ts
│   │   │       └── assessment.ts
│   │   ├── utils/                     # General utilities
│   │   │   ├── format.ts              # Date, number formatting
│   │   │   ├── errors.ts              # Error handling utilities
│   │   │   ├── constants.ts           # Application constants
│   │   │   └── helpers.ts             # Helper functions
│   │   ├── rls/                       # RLS policy helpers
│   │   │   ├── policies.ts            # RLS policy templates
│   │   │   └── helpers.ts             # RLS helper functions
│   │   └── logger.ts                  # Structured logging
│   ├── types/                         # TypeScript type definitions
│   │   ├── database.ts                # Generated Supabase types
│   │   ├── api.ts                     # API request/response types
│   │   ├── domain.ts                  # Domain model types
│   │   └── index.ts                   # Re-exported types
│   ├── hooks/                         # Custom React hooks
│   │   ├── useUser.ts                 # User data hook
│   │   ├── useCourse.ts               # Course data hook
│   │   ├── useProgress.ts             # Progress tracking hook
│   │   ├── useAssessment.ts           # Assessment hook
│   │   ├── useQA.ts                   # Q&A hook
│   │   └── useAuth.ts                 # Authentication hook
│   └── constants/                     # Application constants
│       ├── roles.ts                   # User role constants
│       ├── dreyfus-stages.ts          # Dreyfus stage constants
│       ├── api-routes.ts              # API route constants
│       └── error-codes.ts             # Error code constants
├── tests/                             # Test files (co-located with source)
│   ├── __mocks__/                     # Mock files
│   │   └── supabase.ts
│   ├── e2e/                           # End-to-end tests
│   │   ├── auth.spec.ts
│   │   ├── course-enrollment.spec.ts
│   │   └── assessment.spec.ts
│   └── setup.ts                       # Test setup
├── public/                            # Static assets
│   ├── images/                        # Images
│   │   ├── logos/
│   │   └── placeholders/
│   ├── icons/                         # Icons (if not using library)
│   └── favicon.ico
└── docs/                              # Documentation
    ├── architecture.md                # This document
    ├── prd.md                         # Product Requirements Document
    └── api/                           # API documentation
        └── openapi.yaml               # OpenAPI specification
```

### Architectural Boundaries

**API Boundaries:**

**Public API Routes (`/api/*`):**
- All routes require authentication (except public course catalog)
- Routes follow RESTful conventions (plural resources)
- All requests validated with Zod schemas
- All responses follow structured format (success/error)
- Rate limiting applied at edge (Vercel) and application level

**Admin API Routes (`/api/admin/*`):**
- Require admin role authentication
- Separate from public API for security
- Additional audit logging for admin actions

**Server Actions (`app/actions/*`):**
- Used for form submissions and mutations
- Co-located with related components or in actions directory
- Revalidate paths after mutations
- Type-safe with TypeScript

**Component Boundaries:**

**Server Components (Default):**
- Public pages, course content, static content
- Direct data fetching in Server Components
- No client-side JavaScript for initial render
- SEO-optimized

**Client Components (`'use client'`):**
- Interactive components (forms, dashboards, Q&A)
- Use React Query for data fetching
- Client-side state management
- Marked explicitly with `'use client'` directive

**Shared Components (`components/ui/`):**
- shadcn/ui components (accessible, reusable)
- Used across all dashboards and pages
- Themed for different user roles

**Service Boundaries:**

**Supabase Client:**
- **Browser Client:** `lib/supabase/client.ts` - For client components
- **Server Client:** `lib/supabase/server.ts` - For Server Components and API routes
- **Middleware Client:** `lib/supabase/middleware.ts` - For Next.js middleware

**API Client Functions (`lib/api/*`):**
- Type-safe API calls using React Query
- Centralized API logic
- Error handling and retry logic
- Request/response transformation

**Data Boundaries:**

**Database Access:**
- All database access through Supabase client
- RLS policies enforce data access at database level
- No direct SQL queries (use Supabase client methods)
- Type-safe queries with generated TypeScript types

**Caching Boundaries:**
- **Next.js Caching:** Public content, SSR/SSG pages
- **React Query Caching:** Authenticated dashboard data
- **Browser Caching:** Static assets via CDN
- **Supabase Caching:** Connection pooling, query result caching

### Requirements to Structure Mapping

**FR Category: User Management & Authentication →**
- **Components:** `components/auth/` (LoginForm, RegisterForm, RoleSelector, ParentConsentForm)
- **API Routes:** `app/api/users/` (user CRUD operations)
- **Server Actions:** `app/actions/auth.ts` (authentication actions)
- **Services:** `lib/api/users.ts` (API client functions)
- **Validation:** `lib/validation/schemas/user.ts`, `lib/validation/forms/login.ts`
- **Types:** `types/domain.ts` (User type)
- **Database:** `supabase/migrations/*_users.sql`, `supabase/migrations/*_auth.sql`
- **RLS Policies:** `supabase/migrations/*_rls_users.sql`
- **Hooks:** `hooks/useUser.ts`, `hooks/useAuth.ts`

**FR Category: Content Discovery & Delivery →**
- **Components:** `components/course/` (CourseCard, CourseOverview, ModuleViewer, VideoPlayer)
- **API Routes:** `app/api/courses/`, `app/api/modules/`, `app/api/lesson-plans/`
- **Pages:** `app/(public)/courses/` (catalog), `app/course/[courseId]/` (content)
- **Services:** `lib/api/courses.ts`
- **Validation:** `lib/validation/schemas/course.ts`
- **Database:** `supabase/migrations/*_courses.sql`, `supabase/migrations/*_modules.sql`
- **RLS Policies:** `supabase/migrations/*_rls_courses.sql`

**FR Category: Learning Progression & Tracking →**
- **Components:** `components/dashboard/` (ProgressCard, AnalyticsWidget)
- **API Routes:** `app/api/progress/`
- **Services:** `lib/api/progress.ts`
- **Hooks:** `hooks/useProgress.ts`
- **Database:** `supabase/migrations/*_progress.sql`, `supabase/migrations/*_module_attempts.sql`
- **RLS Policies:** `supabase/migrations/*_rls_progress.sql`

**FR Category: Assessment & Evaluation →**
- **Components:** `components/assessment/` (AssessmentForm, MCQQuestion, TextAnswer, FileUpload)
- **API Routes:** `app/api/assessments/`
- **Server Actions:** `app/actions/assessment.ts`
- **Services:** `lib/api/assessments.ts`
- **Validation:** `lib/validation/schemas/assessment.ts`
- **Database:** `supabase/migrations/*_assessments.sql`, `supabase/migrations/*_assessment_submissions.sql`
- **RLS Policies:** `supabase/migrations/*_rls_assessments.sql`

**FR Category: Peer Interaction & Community (Lite) →**
- **Components:** `components/qa/` (QAPost, QAThread, QAReply, QASearch, QAModeration)
- **API Routes:** `app/api/qa/`
- **Services:** `lib/api/qa.ts`
- **Hooks:** `hooks/useQA.ts`
- **Validation:** `lib/validation/schemas/qa.ts`
- **Database:** `supabase/migrations/*_qa_posts.sql`, `supabase/migrations/*_qa_replies.sql`
- **RLS Policies:** `supabase/migrations/*_rls_qa.sql`

**FR Category: Certificate & Credentialing →**
- **Components:** `components/dashboard/CertificateCard.tsx`
- **API Routes:** `app/api/certificates/`
- **Server Actions:** `app/actions/certificate.ts` (PDF generation)
- **Services:** `lib/api/certificates.ts`
- **Database:** `supabase/migrations/*_certificates.sql`
- **Storage:** Supabase Storage for PDF files

**FR Category: Analytics & Reporting →**
- **Components:** `components/dashboard/AnalyticsWidget.tsx`
- **API Routes:** `app/api/analytics/`
- **Services:** `lib/api/analytics.ts`
- **Database:** Views and queries for analytics (read replicas)

**FR Category: Content Management & Administration →**
- **Components:** Admin components in `components/admin/` (to be created)
- **API Routes:** `app/api/admin/`
- **Pages:** `app/admin/` (admin dashboard)
- **Database:** Admin-specific tables and RLS policies

**FR Category: Compliance & Safety →**
- **Middleware:** `app/middleware.ts` (age verification, route protection)
- **RLS Policies:** All tables have compliance-aware RLS policies
- **Audit Logging:** `supabase/migrations/*_audit_logs.sql`
- **Components:** `components/auth/ParentConsentForm.tsx`
- **Services:** `lib/rls/policies.ts` (RLS policy templates)

**Cross-Cutting Concerns:**

**Authentication System →**
- **Middleware:** `app/middleware.ts`
- **Components:** `components/auth/`
- **Services:** `lib/supabase/` (client setup)
- **Types:** `types/domain.ts` (Auth types)
- **Database:** `supabase/migrations/*_auth.sql`

**Error Handling →**
- **Utilities:** `lib/utils/errors.ts`
- **Components:** `components/shared/ErrorBoundary.tsx`
- **Constants:** `constants/error-codes.ts`
- **Logging:** `lib/logger.ts`

**Validation →**
- **Schemas:** `lib/validation/schemas/` (domain schemas)
- **API Schemas:** `lib/validation/api/` (request/response schemas)
- **Form Schemas:** `lib/validation/forms/` (form validation)

**State Management →**
- **React Query:** Configured in root layout
- **Hooks:** `hooks/` (custom data fetching hooks)
- **Server Components:** Default for public content

### Integration Points

**Internal Communication:**

**Frontend → Backend:**
- **API Routes:** REST endpoints in `app/api/`
- **Server Actions:** Form submissions and mutations
- **React Query:** Client-side data fetching with caching

**Component Communication:**
- **Props:** Parent-child component communication
- **React Query:** Shared data via query cache
- **Server Components:** Direct data fetching, no client state

**Backend → Database:**
- **Supabase Client:** Type-safe database access
- **RLS Policies:** Database-level access control
- **Migrations:** Version-controlled schema changes

**External Integrations:**

**Supabase Services:**
- **Database:** PostgreSQL with RLS
- **Auth:** Supabase Auth (JWT-based)
- **Storage:** File uploads (assessments, certificates, lesson plans)
- **Edge Functions:** Serverless functions for compliance logic

**Third-Party Services:**
- **Sentry:** Error tracking and performance monitoring
- **Vercel Analytics:** Core Web Vitals tracking
- **Email Service:** (To be determined - Supabase or external)

**Data Flow:**

**Public Content Flow:**
1. User requests public page
2. Next.js Server Component fetches data from Supabase
3. Data rendered on server (SSR/SSG)
4. HTML sent to client

**Authenticated Dashboard Flow:**
1. User navigates to dashboard
2. Next.js middleware verifies authentication
3. Client Component loads
4. React Query fetches data from API routes
5. API routes query Supabase with RLS enforcement
6. Data cached in React Query
7. UI updates with cached data
8. Background polling keeps data fresh

**Assessment Submission Flow:**
1. User completes assessment form
2. Client validates with Zod schema
3. Server Action or API route receives submission
4. Server validates with Zod schema
5. Supabase client inserts with RLS check
6. Assessment queued for review (if needed)
7. React Query cache invalidated
8. UI updates optimistically

### File Organization Patterns

**Configuration Files:**
- **Root Level:** `package.json`, `tsconfig.json`, `next.config.js`, `tailwind.config.ts`
- **Environment:** `.env.local` (gitignored), `.env.example` (committed)
- **Supabase:** `supabase/config.toml`, `supabase/migrations/`
- **CI/CD:** `.github/workflows/ci.yml`

**Source Organization:**
- **App Router:** `src/app/` (routes, API, actions)
- **Components:** `src/components/` (organized by feature/domain)
- **Utilities:** `src/lib/` (services, validation, utils)
- **Types:** `src/types/` (centralized type definitions)
- **Hooks:** `src/hooks/` (custom React hooks)
- **Constants:** `src/constants/` (application constants)

**Test Organization:**
- **Co-located:** Test files next to source files (`Component.test.tsx`)
- **E2E Tests:** `tests/e2e/` (Playwright tests)
- **Mocks:** `tests/__mocks__/` (shared mocks)

**Asset Organization:**
- **Images:** `public/images/` (organized by type)
- **Icons:** Use icon library (lucide-react) or `public/icons/`
- **Documents:** Stored in Supabase Storage (not `/public/`)

### Development Workflow Integration

**Development Server Structure:**
- **Next.js Dev Server:** `npm run dev` (runs on port 3000)
- **Supabase Local:** `supabase start` (local development)
- **Hot Reloading:** Automatic for components and API routes
- **Type Checking:** Continuous TypeScript checking

**Build Process Structure:**
- **Next.js Build:** `npm run build` (production build)
- **Type Checking:** `npm run type-check` (TypeScript validation)
- **Linting:** `npm run lint` (ESLint)
- **Testing:** `npm run test` (Jest), `npm run test:e2e` (Playwright)

**Deployment Structure:**
- **Vercel:** Automatic deployment from GitHub
- **Supabase:** Production database and services
- **Environment Variables:** Configured in Vercel dashboard
- **Migrations:** Run automatically via Supabase CLI or dashboard

---
