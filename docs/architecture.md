# Architecture Overview

AI Made For All is built on a modern, scalable, and maintainable architecture using Next.js, Supabase, and a domain-driven design approach.

## Core Technical Stack

- **Frontend**: Next.js 14.2 (App Router), React 18, Tailwind CSS 4.1
- **Backend**: Next.js Server Actions & API Routes
- **Database**: Supabase (PostgreSQL) with Row Level Security (RLS)
- **Authentication**: Supabase Auth (Magic Links, OAuth, Email/Password)
- **Validation**: Zod (AR7)
- **Monitoring**: Sentry, Vercel Analytics
- **CI/CD**: GitHub Actions, Vercel

## Key Architectural Decisions (ADRs)

For detailed architectural decisions, please refer to the [Architecture Decision Records (ADRs)](./architecture/index.md).

- **[AR7: Schema Validation using Zod](./architecture/03-core-architectural-decisions.md)** - All data entering the system is validated at the boundary.
- **[AR21-23: Naming Conventions](./architecture/04-implementation-patterns-consistency-rules.md)** - Strict naming conventions for database and frontend.
- **[AR24: Next.js App Router Structure](./architecture/05-project-structure-boundaries.md)** - Clean separation of concerns using the App Router.

## System Components

### 1. User Roles & Permissions
The system supports four distinct roles: Student, Teacher, Parent, and Admin. Permissions are enforced at the database level using Supabase RLS.

### 2. Learning Management
Course content follows the Dreyfus Model for skill-based learning, with modules, lessons, and assessments.

### 3. Q&A and Discussion
Real-time discussion platform with content moderation and profanity filtering.

### 4. Compliance & Privacy
- **COPPA**: Parental consent workflows for children under 13.
- **FERPA**: Soft delete patterns and immutable audit logs for educational data.

## Deployment & Infrastructure

For deployment procedures, see the [Deployment Runbook](./operations/deployment-runbook.md).
For disaster recovery, see the [Disaster Recovery Plan](./operations/disaster-recovery.md).
