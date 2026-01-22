# Story 2.1: Supabase Auth Integration & Session Management

**Epic:** Epic 2 - Multi-Role Authentication System

**User Story:**

As a **developer**,
I want **Supabase Auth integrated with session management**,
So that **users can securely authenticate and maintain sessions across the platform**.


## Acceptance Criteria

**Given** Supabase is connected to the Next.js application
**When** I implement Supabase Auth integration
**Then** `lib/auth/` directory contains:
- `client.ts` - Client-side auth utilities (signUp, signIn, signOut)
- `server.ts` - Server-side auth utilities (getUser, getSession)
- `session.ts` - Session management helpers
**And** Auth hooks are created:
- `useAuth()` - Returns current user and auth state
- `useUser()` - Returns current user profile with role
**And** Session cookies are configured with:
- HttpOnly flag enabled
- Secure flag enabled (HTTPS only)
- SameSite=Lax
- 7-day expiration
**And** Server Components can access user session via `getUser()`
**And** Client Components can access user session via `useAuth()`
**And** Sessions persist across page refreshes
**And** Token refresh is handled automatically by Supabase client

## Requirements Covered

- AR4: Authentication - Supabase Auth
- NFR12: Data in transit must use TLS 1.2 or higher
- NFR14: Session tokens must be securely generated and validated

## Implementation Notes

- Install `@supabase/auth-helpers-nextjs`
- Configure auth utilities in `lib/auth/`
- Create custom hooks for client-side auth
- Set up server-side session management
