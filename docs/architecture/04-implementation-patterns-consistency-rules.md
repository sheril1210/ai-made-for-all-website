# Implementation Patterns & Consistency Rules

### Pattern Categories Defined

**Critical Conflict Points Identified:** 9 major pattern categories where AI agents could make different choices, potentially causing implementation conflicts, data inconsistencies, and compliance violations.

These patterns ensure all agents (human or AI) follow the same rules, preventing:
- Naming inconsistencies
- Structural conflicts
- Format mismatches
- Communication breakdowns
- Process variations

### Naming Patterns

**Database Naming Conventions:**

✅ **snake_case for all database objects** (PostgreSQL standard)

- **Tables:** `users`, `courses`, `module_attempts`, `assessments`, `qa_posts`
- **Columns:** `user_id`, `created_at`, `updated_at`, `is_active`
- **Foreign Keys:** `user_id`, `course_id`, `parent_user_id`
- **Indexes:** `idx_users_email`, `idx_courses_dreyfus_stage`
- **Constraints:** `pk_users`, `fk_courses_user_id`

**Rationale:**
- PostgreSQL standard convention
- No quoted identifiers needed
- Clean SQL, clean migrations, clean RLS policies
- Supabase TypeScript client automatically maps to camelCase in code
- Consistent with Supabase tooling and documentation

**❌ DO NOT use camelCase in PostgreSQL** - causes quoting issues, index pain, and inconsistent tooling.

**API Naming Conventions:**

✅ **Plural REST resources** (RESTful standard)

- **Resources:** `/api/users`, `/api/courses`, `/api/modules`, `/api/assessments`
- **Nested Resources:** `/api/courses/[courseId]/modules`, `/api/users/[userId]/progress`
- **Admin Routes:** `/api/admin/users`, `/api/admin/courses`
- **Route Parameters:** `[courseId]`, `[moduleId]`, `[userId]` (camelCase in Next.js dynamic routes)
- **Query Parameters:** `?page=1&limit=10&stage=beginner` (snake_case for query params)

**Rationale:**
- REST is built around resources, not actions
- Scales perfectly to admin routes
- Clear resource semantics
- Industry standard

**Code Naming Conventions:**

✅ **TypeScript/React standard conventions**

- **Components:** PascalCase - `UserCard.tsx`, `CourseOverview.tsx`, `ProgressBar.tsx`
- **Functions:** camelCase - `getUserProgress()`, `createCourse()`, `validateAssessment()`
- **Variables:** camelCase - `userId`, `courseData`, `isLoading`
- **Constants:** UPPER_CASE - `MAX_ATTEMPTS`, `DEFAULT_PAGE_SIZE`, `API_BASE_URL`
- **Types/Interfaces:** PascalCase - `User`, `Course`, `AssessmentResult`
- **Enums:** PascalCase - `DreyfusStage`, `UserRole`

**File Naming Patterns:**

✅ **Context-appropriate naming**

- **Components:** PascalCase - `/components/UserCard.tsx`, `/components/CourseProgressBar.tsx`
- **Routes/Pages:** kebab-case - `/app/student-dashboard/page.tsx`, `/app/course-overview/[courseId]/page.tsx`
- **Utilities/Services:** camelCase - `/lib/userService.ts`, `/lib/validateAssessment.ts`
- **Types:** camelCase - `/types/user.ts`, `/types/course.ts`
- **API Routes:** kebab-case folders, camelCase files - `/app/api/users/route.ts`, `/app/api/course-progress/route.ts`

**Rationale:**
- Matches Next.js App Router conventions
- Standard for large-scale TypeScript projects
- Clear distinction between component files and route files

### Structure Patterns

**Project Organization:**

✅ **Next.js App Router structure with domain separation**

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Auth group routes
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/              # Dashboard group routes
│   │   ├── student-dashboard/
│   │   ├── teacher-dashboard/
│   │   ├── parent-dashboard/
│   │   └── professional-dashboard/
│   ├── (public)/                 # Public group routes
│   │   ├── courses/
│   │   └── about/
│   ├── api/                      # API routes
│   │   ├── users/
│   │   ├── courses/
│   │   ├── assessments/
│   │   └── admin/
│   ├── layout.tsx
│   └── page.tsx
├── components/                   # Shared React components
│   ├── ui/                       # shadcn/ui components
│   ├── dashboard/                # Dashboard-specific components
│   ├── course/                   # Course-related components
│   └── assessment/               # Assessment components
├── lib/                          # Utility functions and services
│   ├── supabase/                 # Supabase client setup
│   ├── api/                      # API client functions
│   ├── validation/               # Zod schemas
│   └── utils/                    # General utilities
├── types/                        # TypeScript type definitions
│   ├── database.ts               # Generated Supabase types
│   ├── api.ts                    # API request/response types
│   └── domain.ts                 # Domain model types
├── hooks/                        # Custom React hooks
│   ├── useUser.ts
│   ├── useCourse.ts
│   └── useProgress.ts
└── constants/                    # Application constants
    ├── roles.ts
    ├── dreyfus-stages.ts
    └── api-routes.ts
```

**Test Organization:**

✅ **Co-located tests with source files**

- **Component Tests:** `UserCard.test.tsx` next to `UserCard.tsx`
- **API Tests:** `route.test.ts` next to `route.ts`
- **Utility Tests:** `userService.test.ts` next to `userService.ts`
- **E2E Tests:** `/tests/e2e/` directory at root level

**Rationale:**
- Tests stay close to code they test
- Easy to find and maintain
- Clear test coverage visibility

**Feature Organization:**

✅ **Domain-driven structure within components**

- Group components by domain/feature: `components/course/`, `components/assessment/`
- Shared UI components in `components/ui/`
- Dashboard-specific components in `components/dashboard/`
- Avoid deep nesting (max 3-4 levels)

**Static Assets:**

✅ **Organized by type**

- **Images:** `/public/images/` (course thumbnails, avatars)
- **Icons:** `/public/icons/` or use icon library (lucide-react)
- **Documents:** Stored in Supabase Storage, not `/public/`
- **Fonts:** Next.js font optimization in `app/layout.tsx`

### Format Patterns

**API Response Formats:**

✅ **Consistent response structure**

**Success Response:**
```typescript
{
  data: T,                    // Response payload
  meta?: {                    // Optional metadata
    page?: number,
    limit?: number,
    total?: number
  }
}
```

**Error Response:**
```typescript
{
  error: {
    code: string,             // Machine-readable error code
    message: string,          // Human-readable message
    details?: object,         // Additional error context
    timestamp: string         // ISO 8601 timestamp
  }
}
```

**Rationale:**
- Consistent structure enables predictable error handling
- Error codes support compliance audit logging
- Metadata supports pagination and analytics

**Data Exchange Formats:**

✅ **JSON with consistent field naming**

- **API JSON:** camelCase - `{ userId: "123", createdAt: "2024-01-01" }`
- **Database:** snake_case - `{ user_id: "123", created_at: "2024-01-01" }`
- **Date Format:** ISO 8601 strings - `"2024-12-11T10:30:00Z"`
- **Boolean:** `true`/`false` (not `1`/`0`)
- **Null:** `null` (not `undefined` or empty string)
- **Arrays:** Always arrays, never single objects for collections

**Rationale:**
- TypeScript/JavaScript standard (camelCase)
- ISO 8601 is unambiguous and timezone-aware
- Consistent null handling prevents bugs

**HTTP Status Code Usage:**

✅ **RESTful status codes**

- **200 OK:** Successful GET, PUT, PATCH
- **201 Created:** Successful POST (resource created)
- **204 No Content:** Successful DELETE
- **400 Bad Request:** Validation errors, malformed requests
- **401 Unauthorized:** Missing or invalid authentication
- **403 Forbidden:** Authenticated but not authorized
- **404 Not Found:** Resource doesn't exist
- **409 Conflict:** Resource conflict (e.g., duplicate email)
- **422 Unprocessable Entity:** Valid format but business logic error
- **500 Internal Server Error:** Server errors

**Rationale:**
- Standard HTTP semantics
- Enables proper error handling
- Supports compliance audit logging

### Communication Patterns

**State Management Patterns:**

✅ **React Server Components + React Query**

**Server Components (Default):**
- Use for public content, course content, static pages
- Fetch data directly in Server Components
- No client-side state needed

**React Query (Authenticated Dashboards):**
- Use for user-specific data (progress, analytics, Q&A)
- Configure with polling (30-60 seconds for MVP)
- Use optimistic updates for better UX
- Cache invalidation on mutations

**React Context (Minimal):**
- Only for UI state (theme, sidebar state)
- NOT for server data

**State Update Pattern:**
✅ **Immutable updates only**

```typescript
// ✅ Correct: Immutable update
setUsers([...users, newUser]);

// ❌ Incorrect: Direct mutation
users.push(newUser);
```

**Event Naming (Future Real-Time):**

✅ **Domain.event format**

- `user.progress.updated`
- `course.module.completed`
- `assessment.submitted`
- `qa.post.created`

**Rationale:**
- Clear event semantics
- Easy to filter and route
- Supports future event sourcing

### Process Patterns

**Error Handling Patterns:**

✅ **Structured error handling with error codes**

**Error Code Categories:**
- **AUTH_***:** Authentication errors - `AUTH_REQUIRED`, `AUTH_INVALID_TOKEN`
- **AUTHZ_***:** Authorization errors - `AUTHZ_INSUFFICIENT_ROLE`, `AUTHZ_PARENT_ACCESS_DENIED`
- **VALIDATION_***:** Validation errors - `VALIDATION_INVALID_EMAIL`, `VALIDATION_MISSING_FIELD`
- **NOT_FOUND_***:** Resource not found - `NOT_FOUND_USER`, `NOT_FOUND_COURSE`
- **CONFLICT_***:** Resource conflicts - `CONFLICT_DUPLICATE_EMAIL`, `CONFLICT_ENROLLMENT_EXISTS`
- **COMPLIANCE_***:** Compliance violations - `COMPLIANCE_COPPA_AGE_VERIFICATION_REQUIRED`, `COMPLIANCE_FERPA_ACCESS_DENIED`
- **SERVER_***:** Server errors - `SERVER_DATABASE_ERROR`, `SERVER_EXTERNAL_API_ERROR`

**Error Handling Flow:**
1. **API Route:** Catch errors, map to error codes, return structured error response
2. **Client:** Catch API errors, map error codes to user-friendly messages
3. **UI:** Display user-friendly messages via toast/alert
4. **Logging:** Log all errors with full context to Sentry

**User-Friendly Error Mapping:**
```typescript
const ERROR_MESSAGES = {
  AUTH_REQUIRED: "Please log in to continue",
  AUTHZ_INSUFFICIENT_ROLE: "You don't have permission to access this",
  VALIDATION_INVALID_EMAIL: "Please enter a valid email address",
  COMPLIANCE_COPPA_AGE_VERIFICATION_REQUIRED: "Age verification required for students under 13",
  // ...
};
```

**Loading State Patterns:**

✅ **Consistent loading state management**

**Loading State Naming:**
- `isLoading` - Initial data fetch
- `isRefetching` - Background refetch (React Query)
- `isSubmitting` - Form submission
- `isUploading` - File upload

**Loading UI Patterns:**
- **Skeletons:** For content areas (course cards, dashboard widgets)
- **Spinners:** For buttons, inline actions
- **Progress Bars:** For file uploads, long operations
- **Suspense Boundaries:** For Server Components

**Empty State Patterns:**
- **No Data:** "No courses available" with action button
- **No Results:** "No results found" with search tips
- **Error State:** Error message with retry button
- **Loading State:** Skeleton or spinner

**Rationale:**
- Consistent UX across all dashboards
- Clear feedback for all user actions
- Accessible loading indicators

### Validation Patterns

**Zod Schema Organization:**

✅ **Shared schemas with API-specific extensions**

**Schema Structure:**
```
lib/validation/
├── schemas/                     # Base domain schemas
│   ├── user.ts                  # User domain schema
│   ├── course.ts                # Course domain schema
│   └── assessment.ts            # Assessment domain schema
├── api/                         # API request/response schemas
│   ├── users.ts                 # User API schemas
│   ├── courses.ts               # Course API schemas
│   └── assessments.ts           # Assessment API schemas
└── forms/                       # Form-specific schemas
    ├── login.ts
    └── enrollment.ts
```

**Validation Layers:**
1. **Client-Side (Forms):** Zod schema validation before submission
2. **API Route:** Zod schema validation for all requests
3. **Database:** RLS policies enforce data access rules

**Schema Reuse Pattern:**
```typescript
// Base schema
const UserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
});

// API request schema (extends base)
const CreateUserRequestSchema = UserSchema.extend({
  role: z.enum(['student', 'teacher', 'parent', 'professional']),
});

// API response schema
const UserResponseSchema = UserSchema.extend({
  id: z.string().uuid(),
  createdAt: z.string().datetime(),
});
```

**Rationale:**
- Single source of truth for data shapes
- Type safety from database to UI
- Consistent validation across layers

### RLS + Supabase Access Patterns

**Query vs Mutate Pattern:**

✅ **Clear separation of read and write operations**

**Read Operations (Queries):**
- Use Supabase client with RLS policies
- RLS automatically filters based on user role and relationships
- No additional filtering needed in application code

**Write Operations (Mutations):**
- Use Supabase client with RLS policies
- RLS policies enforce write permissions
- Application code validates business logic

**Auth Context Pattern:**
```typescript
// ✅ Correct: Use auth.uid() in RLS policies
CREATE POLICY "Users can view own data"
ON users FOR SELECT
USING (auth.uid() = id);

// ✅ Correct: Use auth.jwt() for role checks
CREATE POLICY "Teachers can view their students"
ON student_progress FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM teacher_students
    WHERE teacher_id = auth.uid()
    AND student_id = student_progress.user_id
  )
);
```

**Parent-Child Linking Pattern:**

✅ **Account relationship tables with RLS**

**Schema:**
```sql
CREATE TABLE parent_child_links (
  id UUID PRIMARY KEY,
  parent_user_id UUID REFERENCES users(id),
  child_user_id UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(parent_user_id, child_user_id)
);

-- RLS Policy
CREATE POLICY "Parents can view their children"
ON parent_child_links FOR SELECT
USING (parent_user_id = auth.uid());
```

**Soft Deletes Pattern:**

✅ **Soft deletes for compliance audit trail**

**Schema:**
```sql
ALTER TABLE users ADD COLUMN deleted_at TIMESTAMPTZ;
ALTER TABLE courses ADD COLUMN deleted_at TIMESTAMPTZ;

-- RLS Policy excludes soft-deleted records
CREATE POLICY "Exclude soft-deleted records"
ON users FOR SELECT
USING (deleted_at IS NULL);
```

**Audit Logging Pattern:**

✅ **Audit log table for compliance**

**Schema:**
```sql
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  action VARCHAR(50),           -- 'create', 'update', 'delete', 'access'
  resource_type VARCHAR(50),    -- 'user', 'course', 'assessment'
  resource_id UUID,
  changes JSONB,                -- Before/after state
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policy: Users can only view their own audit logs
CREATE POLICY "Users view own audit logs"
ON audit_logs FOR SELECT
USING (user_id = auth.uid());
```

**RLS Template Patterns:**

✅ **Reusable RLS policy patterns for each role**

**Student Pattern:**
```sql
-- Students can only access their own data
CREATE POLICY "students_own_data"
ON {table} FOR {operation}
USING (user_id = auth.uid());
```

**Teacher Pattern:**
```sql
-- Teachers can access their students' data
CREATE POLICY "teachers_student_data"
ON {table} FOR {operation}
USING (
  EXISTS (
    SELECT 1 FROM teacher_students
    WHERE teacher_id = auth.uid()
    AND student_id = {table}.user_id
  )
);
```

**Parent Pattern:**
```sql
-- Parents can access their children's data
CREATE POLICY "parents_child_data"
ON {table} FOR {operation}
USING (
  EXISTS (
    SELECT 1 FROM parent_child_links
    WHERE parent_user_id = auth.uid()
    AND child_user_id = {table}.user_id
  )
);
```

**Admin Pattern:**
```sql
-- Admins can access all data
CREATE POLICY "admins_all_data"
ON {table} FOR {operation}
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()
    AND role = 'admin'
  )
);
```

**Rationale:**
- RLS policies enforce compliance at database level
- Clear audit trail for COPPA/FERPA
- Prevents data leaks from application bugs

### Client Data Fetching Patterns

**Server Actions Pattern:**

✅ **Use Server Actions for form submissions and mutations**

**Location:** Co-located with components or in `app/actions/`

**Pattern:**
```typescript
// app/actions/course.ts
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function enrollInCourse(courseId: string) {
  const supabase = createClient()
  // ... enrollment logic
  revalidatePath('/student-dashboard')
  return { success: true }
}
```

**React Query Pattern:**

✅ **Use React Query for authenticated dashboard data**

**Query Configuration:**
```typescript
// hooks/useCourseProgress.ts
import { useQuery } from '@tanstack/react-query'

export function useCourseProgress(courseId: string) {
  return useQuery({
    queryKey: ['course-progress', courseId],
    queryFn: () => fetchCourseProgress(courseId),
    staleTime: 30000,        // 30 seconds
    refetchInterval: 60000, // Poll every 60 seconds (MVP)
  })
}
```

**Caching Rules:**
- **Stale Time:** 30 seconds for user progress data
- **Cache Time:** 5 minutes for course content
- **Refetch Interval:** 60 seconds for real-time-like updates (MVP)
- **Background Refetch:** Enabled for better UX

**Invalidation Patterns:**
```typescript
// After mutation, invalidate related queries
await queryClient.invalidateQueries(['course-progress', courseId])
await queryClient.invalidateQueries(['user-certificates'])
```

**Optimistic Updates:**

✅ **Use optimistic updates for better UX**

```typescript
useMutation({
  mutationFn: submitAssessment,
  onMutate: async (newAssessment) => {
    // Cancel outgoing refetches
    await queryClient.cancelQueries(['assessments'])
    
    // Snapshot previous value
    const previous = queryClient.getQueryData(['assessments'])
    
    // Optimistically update
    queryClient.setQueryData(['assessments'], (old) => [...old, newAssessment])
    
    return { previous }
  },
  onError: (err, newAssessment, context) => {
    // Rollback on error
    queryClient.setQueryData(['assessments'], context.previous)
  },
})
```

**Rationale:**
- Server Actions for simple mutations (forms)
- React Query for complex data fetching with caching
- Optimistic updates improve perceived performance
- Polling supports MVP near-real-time requirements

### Logging & Monitoring Patterns

**Sentry Integration Pattern:**

✅ **Structured error logging with context**

**Error Logging:**
```typescript
import * as Sentry from '@sentry/nextjs'

try {
  // ... operation
} catch (error) {
  Sentry.captureException(error, {
    tags: {
      component: 'CourseEnrollment',
      userId: user.id,
      courseId: course.id,
    },
    extra: {
      userRole: user.role,
      enrollmentAttempt: attemptCount,
    },
  })
  throw error
}
```

**Performance Monitoring:**
```typescript
const transaction = Sentry.startTransaction({
  name: 'Course Module Load',
  op: 'course.load',
})

// ... operation

transaction.finish()
```

**Supabase Logging Pattern:**

✅ **Use Supabase logs for backend operations**

- **Database Logs:** Automatic via Supabase dashboard
- **Edge Function Logs:** Structured logging in Edge Functions
- **Auth Logs:** Automatic via Supabase Auth

**Structured Logging Pattern:**

✅ **Consistent log format**

```typescript
// lib/logger.ts
export function logEvent(
  level: 'info' | 'warn' | 'error',
  message: string,
  context: {
    userId?: string,
    action?: string,
    resource?: string,
    metadata?: object,
  }
) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...context,
  }
  
  // Send to Sentry for errors
  if (level === 'error') {
    Sentry.captureMessage(message, {
      level: 'error',
      extra: context,
    })
  }
  
  // Also log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log(JSON.stringify(logEntry))
  }
}
```

**API-Level Logging Rules:**

✅ **Log all API operations for compliance**

- **Log:** All API requests (method, path, user, timestamp)
- **Log:** All authentication attempts (success/failure)
- **Log:** All data access (for COPPA/FERPA audit)
- **Log:** All mutations (create, update, delete)
- **Don't Log:** Request/response bodies (privacy)
- **Don't Log:** Passwords or sensitive data

**Rationale:**
- Comprehensive logging supports compliance audit requirements
- Structured logs enable efficient debugging
- Performance monitoring identifies bottlenecks
- Error tracking enables proactive issue resolution

### Enforcement Guidelines

**All AI Agents MUST:**

1. ✅ **Follow naming conventions exactly** - No deviations from snake_case (DB), camelCase (code), PascalCase (components)
2. ✅ **Use RLS policies for all data access** - Never bypass RLS, always use Supabase client
3. ✅ **Validate all inputs with Zod** - Client-side and server-side validation required
4. ✅ **Use structured error responses** - All API errors must follow error response format
5. ✅ **Log all operations for compliance** - Use structured logging for audit trail
6. ✅ **Follow project structure** - Place files in correct directories
7. ✅ **Use React Query for authenticated data** - Server Components for public, React Query for dashboards
8. ✅ **Implement loading states** - All async operations must show loading indicators
9. ✅ **Handle errors gracefully** - All errors must be caught and handled with user-friendly messages

**Pattern Enforcement:**

- **Code Review:** Check for pattern compliance in PRs
- **Linting:** ESLint rules enforce naming conventions
- **Type Safety:** TypeScript catches many pattern violations
- **Testing:** Tests verify pattern compliance
- **Documentation:** This architecture document serves as pattern reference

**Pattern Updates:**

- Patterns can be updated via architecture document updates
- All team members must be notified of pattern changes
- Breaking pattern changes require migration plan

---
