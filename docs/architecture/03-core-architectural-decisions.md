# Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- Data modeling approach (Supabase native schema with RLS)
- Migration strategy (Supabase migrations)
- Caching strategy (Hybrid: Next.js + React Query)
- Authorization patterns (RLS policies + middleware)
- State management (React Server Components + React Query)
- Error handling standards (Structured error responses)
- Environment configuration (Vercel + Supabase env vars)

**Important Decisions (Shape Architecture):**
- API documentation approach (OpenAPI/Swagger)
- Rate limiting strategy (Supabase + Vercel edge)
- Monitoring and logging (Sentry + Supabase logs)
- CI/CD pipeline (GitHub Actions)

**Deferred Decisions (Post-MVP):**
- Advanced analytics infrastructure
- Real-time WebSocket implementation
- Microservice split strategy
- Advanced caching layers (Redis)

### Data Architecture

**Decision 1: Data Modeling Approach**

**Choice:** Supabase Native Schema Design with Row Level Security (RLS)

**Rationale:**
- **RLS Critical for Compliance:** Row Level Security is essential for COPPA/FERPA compliance, enabling fine-grained access control at the database level
- **Multi-Role RBAC:** RLS policies can enforce role-based access (students see only their data, teachers see their class data, parents see their child's data)
- **Type Safety:** Supabase TypeScript client provides type-safe database queries
- **No ORM Overhead:** Direct PostgreSQL access is simpler and more performant
- **Compliance-Friendly:** RLS policies provide audit trail and access control at the data layer

**Implementation:**
- Use Supabase PostgreSQL schema directly
- Define RLS policies for all tables
- Use Supabase TypeScript client for type-safe queries
- Generate TypeScript types from database schema

**Affects:** All data access patterns, API endpoints, compliance audit trails

---

**Decision 2: Migration Strategy**

**Choice:** Supabase Migrations

**Rationale:**
- **Integrated Tooling:** Supabase migrations are integrated with the platform
- **Version Control:** Migration files can be version controlled in Git
- **Rollback Support:** Supabase provides migration rollback capabilities
- **Team Collaboration:** Standardized migration process for team development
- **Production Safety:** Migrations can be tested in staging before production

**Implementation:**
- Use `supabase migration` CLI commands
- Store migration files in `supabase/migrations/` directory
- Apply migrations via Supabase CLI or dashboard
- Version control all migration files

**Affects:** Database schema evolution, team collaboration, deployment process

---

**Decision 3: Caching Strategy**

**Choice:** Hybrid Caching Approach

**Components:**
1. **Next.js Built-in Caching** for public/SSR content:
   - React Server Components caching
   - `fetch` API caching with revalidation
   - Incremental Static Regeneration (ISR) for course catalog
   - Static Site Generation (SSG) for marketing pages

2. **React Query (TanStack Query)** for authenticated dashboards:
   - Client-side data fetching and caching
   - Background refetching (supports MVP polling requirements)
   - Optimistic updates for better UX
   - Automatic cache invalidation

3. **Supabase Caching:**
   - Connection pooling
   - Query result caching (where appropriate)
   - Edge function caching

**Rationale:**
- **Public Content:** Next.js caching is optimal for SEO-critical public pages
- **Authenticated Dashboards:** React Query provides powerful caching and polling for dynamic user data
- **MVP Requirements:** React Query's polling support aligns with MVP near-real-time requirements
- **Future-Proof:** Easy to migrate from polling to WebSockets post-MVP
- **Performance:** Multi-layer caching optimizes for different use cases

**Implementation:**
- Configure Next.js caching for public routes
- Set up React Query provider for authenticated routes
- Configure polling intervals (30-60 seconds) for MVP
- Use React Query for progress tracking, analytics, Q&A updates

**Affects:** Performance, user experience, MVP polling implementation, future real-time migration

---

### Authentication & Security

**Decision 4: Authorization Patterns**

**Choice:** Multi-Layer Authorization (RLS + Middleware + API Route Guards)

**Layers:**
1. **Database Layer (RLS Policies):**
   - Row-level security policies enforce data access at database level
   - Policies based on user role, account relationships (parent-child, teacher-class)
   - Compliance audit trail at data layer

2. **Middleware Layer (Next.js Middleware):**
   - Route protection based on authentication status
   - Role-based route access (redirect unauthorized users)
   - Public vs. authenticated route separation

3. **API Route Guards:**
   - Additional authorization checks in API routes
   - Role verification before processing requests
   - Request validation and sanitization

**Rationale:**
- **Defense in Depth:** Multiple layers of authorization provide security redundancy
- **Compliance:** RLS policies provide database-level audit trail for COPPA/FERPA
- **Performance:** RLS reduces need for application-level filtering
- **Maintainability:** Clear separation of concerns across layers

**Implementation:**
- Define RLS policies for all tables (users, courses, progress, assessments, Q&A)
- Implement Next.js middleware for route protection
- Add authorization checks in API route handlers
- Use Supabase RLS helper functions for policy creation

**Affects:** All authenticated routes, data access patterns, compliance audit trails, security posture

---

**Decision 5: Security Middleware**

**Choice:** Next.js Middleware + Supabase Auth Helpers

**Components:**
- **Next.js Middleware:** Route protection, role-based access control
- **Supabase Auth Helpers:** Server-side session management, cookie handling
- **API Route Guards:** Request validation, rate limiting checks

**Rationale:**
- **SSR/SSG Compatibility:** Supabase Auth Helpers work seamlessly with Next.js App Router
- **Session Management:** Secure cookie-based sessions
- **Role-Based Routing:** Middleware can redirect based on user role
- **Compliance:** Clear session boundaries for audit logging

**Implementation:**
- Use `@supabase/auth-helpers-nextjs` for session management
- Implement middleware for route protection
- Add role-based route guards
- Configure secure cookie settings

**Affects:** Authentication flow, session management, route protection, security posture

---

**Decision 6: API Security Strategy**

**Choice:** Multi-Layer API Security

**Components:**
1. **Authentication:** Supabase Auth tokens (JWT)
2. **Authorization:** RLS policies + API route guards
3. **Rate Limiting:** Vercel Edge Functions + Supabase rate limits
4. **Input Validation:** Zod schemas for all API requests
5. **Output Sanitization:** Sanitize all user-generated content

**Rationale:**
- **Compliance:** Comprehensive security for COPPA/FERPA requirements
- **Scalability:** Edge-based rate limiting handles traffic spikes
- **Type Safety:** Zod validation ensures data integrity
- **Security:** Multiple layers prevent common vulnerabilities

**Implementation:**
- Validate all API requests with Zod schemas
- Implement rate limiting in API routes
- Sanitize user-generated content (Q&A posts, assessments)
- Use Supabase RLS for data access control
- Log security events for audit trail

**Affects:** All API endpoints, security posture, compliance audit trails, performance

---

### API & Communication Patterns

**Decision 7: API Documentation Approach**

**Choice:** OpenAPI/Swagger Specification

**Rationale:**
- **Compliance:** Documented APIs support audit requirements
- **Team Collaboration:** Clear API contracts for frontend/backend teams
- **External Integration:** Future school/partner integrations require documented APIs
- **Maintainability:** API documentation stays in sync with code
- **Testing:** OpenAPI specs enable automated API testing

**Implementation:**
- Generate OpenAPI specs from API route handlers
- Use tools like `next-swagger-doc` or manual OpenAPI files
- Host API documentation at `/api/docs` route
- Keep documentation updated with code changes

**Affects:** API development, team collaboration, external integrations, compliance documentation

---

**Decision 8: Error Handling Standards**

**Choice:** Structured Error Responses with Error Codes

**Format:**
```typescript
{
  error: {
    code: string,        // Machine-readable error code
    message: string,     // Human-readable message
    details?: object,    // Additional error context
    timestamp: string    // Error timestamp
  }
}
```

**Error Categories:**
- **Authentication Errors:** 401 Unauthorized
- **Authorization Errors:** 403 Forbidden
- **Validation Errors:** 400 Bad Request
- **Not Found Errors:** 404 Not Found
- **Server Errors:** 500 Internal Server Error
- **Compliance Errors:** Specific codes for COPPA/FERPA violations

**Rationale:**
- **Compliance:** Structured errors support audit logging
- **Debugging:** Error codes enable efficient troubleshooting
- **User Experience:** Clear error messages for different user types
- **Monitoring:** Structured errors enable better error tracking

**Implementation:**
- Define error code constants
- Create error response utility functions
- Implement error logging for compliance audit
- Provide user-friendly error messages based on role

**Affects:** All API endpoints, error logging, user experience, compliance audit trails

---

**Decision 9: Rate Limiting Strategy**

**Choice:** Multi-Layer Rate Limiting

**Layers:**
1. **Vercel Edge Functions:** Rate limiting at edge for public APIs
2. **Supabase Rate Limits:** Built-in rate limiting for database queries
3. **API Route Rate Limiting:** Application-level rate limiting for sensitive endpoints

**Rationale:**
- **Performance:** Edge-based rate limiting reduces server load
- **Security:** Multiple layers prevent abuse
- **Compliance:** Rate limiting supports audit requirements
- **Scalability:** Edge-based limiting scales with traffic

**Implementation:**
- Configure Vercel rate limiting for public routes
- Use Supabase rate limits for database operations
- Implement custom rate limiting for sensitive endpoints (assessments, file uploads)
- Log rate limit violations for security monitoring

**Affects:** API performance, security posture, scalability, compliance monitoring

---

### Frontend Architecture

**Decision 10: State Management Approach**

**Choice:** React Server Components + React Query (TanStack Query)

**Components:**
1. **React Server Components:** Server-side data fetching and rendering
   - Course content, lesson plans, public pages
   - SEO-critical content
   - Static and server-rendered pages

2. **React Query:** Client-side state management for authenticated dashboards
   - User progress, analytics, Q&A updates
   - Polling for near-real-time updates (MVP)
   - Optimistic updates for better UX

3. **React Context:** Minimal global state (theme, user preferences)
   - UI state only
   - Not for server data

**Rationale:**
- **Performance:** Server Components reduce client-side JavaScript
- **SEO:** Server Components enable SSR/SSG for public content
- **User Experience:** React Query provides excellent caching and polling
- **MVP Requirements:** React Query polling supports MVP near-real-time needs
- **Future-Proof:** Easy migration from polling to WebSockets

**Implementation:**
- Use Server Components for public and course content pages
- Use React Query for authenticated dashboard data
- Configure React Query with polling intervals (30-60 seconds)
- Use React Context sparingly for UI-only state

**Affects:** Performance, user experience, MVP polling implementation, bundle size, SEO

---

**Decision 11: Performance Optimization Strategy**

**Choice:** Multi-Layer Performance Optimization

**Strategies:**
1. **Code Splitting:**
   - Route-based code splitting (automatic with App Router)
   - Component-level lazy loading for heavy components
   - Dynamic imports for dashboard modules

2. **Image Optimization:**
   - Next.js Image component with automatic optimization
   - Responsive images for different screen sizes
   - Lazy loading for below-the-fold images

3. **Font Optimization:**
   - Next.js font optimization (automatic)
   - Preload critical fonts
   - Font display strategies

4. **Bundle Optimization:**
   - Tree shaking (automatic with Next.js)
   - Minification (automatic)
   - Analyze bundle size regularly

5. **Caching:**
   - Next.js caching for public content
   - React Query caching for authenticated data
   - Browser caching headers

**Rationale:**
- **Performance Targets:** Meets PRD requirements (< 2 seconds page load)
- **User Experience:** Fast loading improves learning experience
- **SEO:** Performance impacts search rankings
- **Scalability:** Optimized bundles reduce server load

**Implementation:**
- Leverage Next.js automatic optimizations
- Configure React Query caching strategies
- Use Next.js Image component for all images
- Monitor Core Web Vitals
- Regular bundle size analysis

**Affects:** Page load performance, user experience, SEO, scalability, Core Web Vitals

---

### Infrastructure & Deployment

**Decision 12: CI/CD Pipeline Approach**

**Choice:** GitHub Actions

**Rationale:**
- **Integration:** Seamless integration with GitHub repositories
- **Vercel Integration:** Vercel has excellent GitHub Actions support
- **Supabase Integration:** Can trigger Supabase migrations
- **Cost-Effective:** Free for public repositories, reasonable for private
- **Flexibility:** Customizable workflows for testing, building, deploying

**Pipeline Stages:**
1. **Lint & Type Check:** ESLint and TypeScript validation
2. **Test:** Unit tests, integration tests (when added)
3. **Build:** Next.js production build
4. **Deploy:** Automatic deployment to Vercel
5. **Database Migrations:** Run Supabase migrations (staging/production)

**Implementation:**
- Create GitHub Actions workflow files
- Configure automatic deployment on push to main
- Set up staging and production environments
- Configure Supabase migration steps

**Affects:** Development workflow, deployment process, code quality, team collaboration

---

**Decision 13: Environment Configuration**

**Choice:** Environment Variables (Vercel + Supabase)

**Environments:**
- **Development:** Local `.env.local` file
- **Staging:** Vercel environment variables
- **Production:** Vercel environment variables

**Configuration:**
- **Supabase:** Project URL, anon key, service role key
- **Next.js:** Public environment variables for client-side
- **API Keys:** Third-party service keys (if needed)
- **Feature Flags:** Environment-based feature toggles

**Rationale:**
- **Security:** Environment variables keep secrets out of code
- **Flexibility:** Different configurations for different environments
- **Compliance:** Secure handling of sensitive data
- **Vercel Integration:** Native environment variable management

**Implementation:**
- Use `.env.local` for local development
- Configure Vercel environment variables for staging/production
- Use `NEXT_PUBLIC_` prefix for client-side variables
- Document all required environment variables

**Affects:** Security, deployment process, environment management, compliance

---

**Decision 14: Monitoring and Logging**

**Choice:** Sentry + Supabase Logs + Vercel Analytics

**Components:**
1. **Sentry:** Error tracking and performance monitoring
   - Frontend error tracking
   - API error tracking
   - Performance monitoring
   - User session replay (optional)

2. **Supabase Logs:** Backend logging
   - Database query logs
   - Authentication logs
   - Edge function logs
   - Audit trail for compliance

3. **Vercel Analytics:** Performance metrics
   - Core Web Vitals
   - Page load times
   - User analytics

**Rationale:**
- **Error Tracking:** Sentry provides comprehensive error monitoring
- **Compliance:** Supabase logs support COPPA/FERPA audit requirements
- **Performance:** Vercel Analytics tracks Core Web Vitals
- **Debugging:** Comprehensive logging enables efficient troubleshooting

**Implementation:**
- Set up Sentry for Next.js
- Configure Supabase logging
- Enable Vercel Analytics
- Set up error alerting
- Configure log retention for compliance

**Affects:** Error tracking, performance monitoring, compliance audit trails, debugging

---

### Decision Impact Analysis

**Implementation Sequence:**

1. **Project Initialization:**
   - Run `create-next-app@latest`
   - Configure TypeScript, ESLint, Tailwind CSS
   - Set up project structure

2. **Supabase Setup:**
   - Create Supabase project
   - Configure database schema
   - Set up RLS policies
   - Configure Supabase Auth

3. **Authentication Integration:**
   - Install Supabase Auth Helpers
   - Configure Next.js middleware
   - Implement route protection
   - Set up role-based access

4. **Data Layer:**
   - Create database schema
   - Define RLS policies
   - Set up Supabase TypeScript client
   - Generate TypeScript types

5. **API Layer:**
   - Create REST API routes
   - Implement error handling
   - Add input validation (Zod)
   - Set up rate limiting

6. **Frontend Integration:**
   - Set up React Query
   - Configure caching strategies
   - Implement Server Components
   - Add shadcn/ui components

7. **Performance Optimization:**
   - Configure Next.js caching
   - Optimize images and fonts
   - Set up code splitting
   - Monitor Core Web Vitals

8. **CI/CD & Monitoring:**
   - Set up GitHub Actions
   - Configure Sentry
   - Enable Vercel Analytics
   - Set up logging

**Cross-Component Dependencies:**

- **RLS Policies → API Routes:** API routes must respect RLS policies
- **Authentication → All Components:** All authenticated features depend on Supabase Auth
- **React Query → API Routes:** Client-side data fetching depends on REST API
- **Error Handling → Monitoring:** Error responses feed into Sentry
- **Rate Limiting → API Routes:** Rate limiting affects all API endpoints
- **Caching → Performance:** Caching strategies affect all data fetching
- **Environment Config → All Components:** All components depend on environment variables

---
