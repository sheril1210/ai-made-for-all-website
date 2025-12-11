# Story 1.2: Configure Supabase Project and Connection

**Epic:** Epic 1 - Project Initialization & Foundation

**User Story:**

As a **developer**,
I want **Supabase backend configured and connected to the Next.js app**,
So that **I can use Supabase for authentication, database, and storage**.

## Acceptance Criteria

**Given** A Next.js project exists
**When** I create a Supabase project and install the Supabase client library
**Then** Supabase client is configured with environment variables
**And** `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set
**And** A `lib/supabase/client.ts` file exports a configured Supabase client
**And** A `lib/supabase/server.ts` file exports server-side Supabase utilities
**And** Connection to Supabase is verified (test query succeeds)
**And** `.env.local` is added to `.gitignore`
**And** `.env.example` documents required environment variables

## Requirements Covered

- AR3: Backend - Supabase (PostgreSQL + Auth + Storage + Edge Functions)
- AR9: Data Modeling - Supabase Native Schema Design with RLS

## Implementation Notes

- Create Supabase project at https://supabase.com
- Install: `npm install @supabase/supabase-js @supabase/auth-helpers-nextjs`
- Configure environment variables in `.env.local`
- Create client and server-side Supabase utilities
- Test connection with a simple query
