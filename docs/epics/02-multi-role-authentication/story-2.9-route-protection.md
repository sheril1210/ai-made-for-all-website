# Story 2.9: Route Protection Middleware

**Epic:** Epic 2 - Multi-Role Authentication System

**User Story:**

As a **developer**,
I want **Next.js middleware to protect authenticated routes with soft delete awareness**,
So that **only logged-in, active users with appropriate roles can access protected pages**.

## Acceptance Criteria

**Given** The Next.js app has middleware configured
**When** A user navigates to any route
**Then** The middleware (`middleware.ts`) checks:
- Is the user authenticated? (session exists)
- Is the user's account active? (`deleted_at IS NULL`)
- Does the user have the required role for this route?
**And** Public routes accessible without authentication:
- `/`, `/login`, `/signup`, `/reset-password`, `/consent/:token`
**And** Protected routes require authentication AND active account:
- `/dashboard/*`, `/profile`, `/courses/*`, `/admin/*`
**And** Role-specific routes are protected:
- `/dashboard/student` → requires 'student' role AND `deleted_at IS NULL`
- `/dashboard/teacher` → requires 'teacher' role AND `deleted_at IS NULL`
- `/dashboard/parent` → requires 'parent' role AND `deleted_at IS NULL`
- `/dashboard/professional` → requires 'professional' role AND `deleted_at IS NULL`
**And** When unauthenticated user tries to access protected route:
- Redirected to `/login?redirect=/original-path`
- After login, redirected back to original path
**And** When user with `deleted_at IS NOT NULL` tries to access:
- Error: "Your account has been deactivated."
- Logged out and redirected to `/login`
**And** Students with `pending_parental_consent`:
- Can access `/profile` and `/consent-pending`
- Cannot access `/dashboard/student` or learning content
- Redirected to `/consent-pending`
**And** Middleware is performant (session check < 50ms)

## Requirements Covered

- FR7: System can enforce role-based access control
- AR12: Authorization - Multi-Layer (RLS + Middleware + API Guards)
- NFR16: RBAC enforced at application and data layer

## Implementation Notes

- Create `middleware.ts` in project root
- Check authentication status
- Check `deleted_at IS NULL` on profile
- Check user roles
- Implement route protection logic
- Handle redirects for different scenarios
