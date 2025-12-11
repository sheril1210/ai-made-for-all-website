# Starter Template Evaluation

### Primary Technology Domain

**Full-Stack Web Application (Next.js App Router)** based on project requirements analysis.

The PRD specifies Next.js App Router as the framework choice, requiring:
- Hybrid SPA + SSR architecture
- Multi-role dashboards (Student, Teacher, Parent, Professional)
- Authentication and authorization
- Database for complex data relationships
- File storage and processing
- API layer for backend operations

### Starter Options Considered

**Option 1: create-next-app (Official Next.js Starter)**
- Official Next.js CLI tool
- Minimal setup with latest Next.js App Router
- TypeScript support
- Flexible architecture - add features as needed
- **Pros:** Official, minimal, full control, clean separation of concerns
- **Cons:** Requires manual setup of auth, database, and other features

**Option 2: T3 Stack (create-t3-app)**
- Full-stack starter with Next.js, TypeScript, tRPC, Prisma, NextAuth.js, Tailwind CSS
- Includes authentication, database ORM, type-safe APIs
- Production-ready patterns
- **Pros:** Includes many features out of the box
- **Cons:** Opinionated stack, tRPC not ideal for compliance-heavy EdTech, framework lock-in

**Evaluation Rationale:**

For an EdTech platform with compliance requirements (COPPA, FERPA), the choice of starter template is critical:

- **Compliance Requirements:** Need clean backend boundaries for audit logging, data access controls, and regulatory compliance
- **Multi-Role Architecture:** Requires flexible API patterns that can evolve with role-based access control
- **Scalability Path:** Must support future microservice split if needed
- **Domain Layering:** Clean separation between frontend and backend for maintainability
- **API Flexibility:** Need REST for external-facing stability and interoperability

**T3 Stack Limitations for EdTech:**
- tRPC has poor backward compatibility patterns
- Hard to audit endpoints for compliance requirements
- Not ideal for COPPA/FERPA logging and compliance
- Difficult to expose external APIs later (schools, partners)
- Becomes painful when splitting backend services
- Framework lock-in reduces flexibility

### Selected Starter: create-next-app

**Rationale for Selection:**

**create-next-app** is the correct choice for this EdTech platform because it provides:

1. **Full Control of Architecture:** Clean slate to design architecture optimized for compliance and multi-role access
2. **Clean Separation of Concerns:** Clear boundaries between frontend and backend
3. **API Pattern Flexibility:** Ability to choose REST, GraphQL, or hybrid approach
4. **Clean Scalability Path:** Architecture can evolve from monolith to microservices
5. **Compliance-Friendly Backend Boundaries:** Clear separation enables proper audit logging and data access controls
6. **Clean Domain Layering:** Proper separation supports maintainability and future growth
7. **Future Microservice Compatibility:** Architecture can split into separate services when required
8. **Avoids Framework Lock-in:** Flexibility to adapt as requirements evolve

**Initialization Command:**

```bash
npx create-next-app@latest ai-made-for-all
```

**Configuration Options:**
- ✅ TypeScript: Yes
- ✅ ESLint: Yes
- ✅ Tailwind CSS: Yes
- ✅ `src/` directory: Yes (recommended for organization)
- ✅ App Router: Yes (required)
- ✅ Import alias: `@/*` (default)

### Recommended Architecture Stack

**This stack is non-negotiable for EdTech compliance and scalability:**

#### 1. Backend: Supabase

**Why Supabase:**
- **PostgreSQL:** Best for relational data, assessment tracking, progress tracking
- **Row Level Security (RLS):** Ideal for multi-role RBAC enforcement
- **Auth Built-in:** Supports parent-student account linking and COPPA flows
- **Edge Functions:** For compliance logic and server-side processing
- **Object Storage:** For videos, images, PDFs (certificates, lesson plans)
- **Real-time Channels:** For future Q&A live updates (post-MVP)
- **Compliance-Friendly:** Clear data boundaries, audit logging support

**Alternative Considered:** Convex
- Excellent but slightly less aligned with compliance-heavy EdTech requirements
- Supabase's PostgreSQL + RLS is better suited for educational data relationships

#### 2. Authentication: Supabase Auth

**Why Supabase Auth (Not NextAuth):**
- Handles parent-student account linking natively
- Supports COPPA flows with custom claims
- Works cleanly with SSR/ISR (Next.js App Router)
- Does not force redundant session layers
- Supports multiple OAuth providers if needed later
- Simpler RBAC implementation

**Why NOT NextAuth:**
- Introduces redundant session layers
- Complicates RBAC for multi-role system
- Additional complexity for parent-child relationships

#### 3. API Style: REST + Selective Server Actions

**REST for External-Facing Stability:**
- Backward compatibility patterns
- Easy to audit endpoints for compliance
- Ideal for COPPA/FERPA logging requirements
- Easy to expose external APIs later (schools, partners)
- Works cleanly when splitting backend services
- Industry standard for interoperability

**Selective Server Actions for Internal Operations:**
- Next.js Server Actions for internal form submissions
- Reduces API surface for simple operations
- Type-safe with TypeScript

**Why NOT tRPC:**
- Poor backward compatibility patterns
- Hard to audit endpoints for compliance
- Not ideal for COPPA/FERPA logging
- Hard to expose external APIs later
- Becomes painful when splitting backend services
- Framework lock-in reduces flexibility

#### 4. Styling: Tailwind CSS + shadcn/ui

**Why This Combination:**
- **WCAG Compliance:** Full accessibility control required by PRD
- **Rapid Iteration:** Fast development velocity for MVP
- **Consistent Components:** Reusable component library
- **Multi-Role Dashboards:** Themed dashboards for different user types
- **Design Velocity:** Excellent component library speeds development
- **Accessibility:** shadcn/ui components built with accessibility in mind

#### 5. Validation: Zod

**Why Zod:**
- Type-safe schema validation
- Works seamlessly with TypeScript
- API request/response validation
- Form validation
- Database schema validation (with Prisma or Supabase)

#### 6. Deployment: Vercel + Supabase

**Vercel:**
- Optimal for Next.js App Router
- SSR/SSG support for public pages
- Edge functions for performance
- Excellent developer experience

**Supabase:**
- Unified backend (database, auth, storage, edge functions)
- Managed PostgreSQL with RLS
- Global edge network
- Compliance-friendly infrastructure

### Architectural Decisions Provided by Starter

**Language & Runtime:**
- **TypeScript:** Full type safety for complex multi-role system
- **Node.js:** Runtime environment
- **Next.js App Router:** Latest routing with Server Components and Server Actions

**Styling Solution:**
- **Tailwind CSS:** Utility-first CSS framework
- **shadcn/ui:** Accessible component library built on Radix UI
- **CSS Modules:** For component-scoped styles if needed

**Build Tooling:**
- **Next.js Built-in:** Turbopack for fast builds
- **TypeScript Compiler:** Type checking and compilation
- **ESLint:** Code quality and consistency
- **Optimization:** Automatic code splitting, image optimization, font optimization

**Testing Framework:**
- **Jest + React Testing Library:** (To be added)
- **Playwright:** (To be added for E2E testing)
- **Testing setup:** Configured after project initialization

**Code Organization:**
- **App Router Structure:** File-based routing in `app/` directory
- **`src/` Directory:** Organized source code structure
- **Import Aliases:** `@/*` for clean imports
- **Component Organization:** Co-located components with routes
- **API Routes:** REST endpoints in `app/api/` directory
- **Server Actions:** In `app/` directory alongside components

**Development Experience:**
- **Hot Reloading:** Fast Refresh for instant updates
- **TypeScript:** Full type checking and IntelliSense
- **ESLint:** Real-time linting
- **Development Server:** Optimized for fast iteration
- **Debugging:** Source maps and debugging support

**Backend Integration (To Be Added):**
- **Supabase Client:** Type-safe database client
- **Supabase Auth:** Authentication integration
- **Supabase Storage:** File upload and storage
- **Supabase Edge Functions:** Serverless functions for compliance logic
- **REST API Routes:** Next.js API routes for backend operations

**Note:** Project initialization using `create-next-app@latest` should be the first implementation story. Subsequent stories will add Supabase integration, shadcn/ui setup, and other stack components.

---

**Stack Summary:**

✅ **create-next-app@latest** - Clean Next.js App Router foundation  
✅ **Next.js App Router** - Hybrid SPA/SSR architecture  
✅ **Supabase** - Unified backend (DB + Auth + Storage + Edge Functions)  
✅ **REST API** - Route handlers and selective server actions  
✅ **Tailwind CSS + shadcn/ui** - Styling and component library  
✅ **Zod** - Type-safe validation  
✅ **Vercel** - Deployment platform (public pages)  
✅ **Supabase** - Backend infrastructure  

**This stack is:**
- ✅ Scalable (supports 20x growth)
- ✅ Maintainable (clean architecture)
- ✅ Compliance-friendly (clear boundaries, audit logging)
- ✅ Flexible (multi-role architecture, future microservice compatibility)
- ✅ Avoids framework lock-in (REST over tRPC)
- ✅ Perfect for future AI-driven features (clean API boundaries)

---
