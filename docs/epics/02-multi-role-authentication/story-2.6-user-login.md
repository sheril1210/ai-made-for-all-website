# Story 2.6: User Login Flow & Authentication

**Epic:** Epic 2 - Multi-Role Authentication System

**User Story:**

As a **registered user**,
I want **to log in with my email and password**,
So that **I can access my account and platform features**.

## Acceptance Criteria

**Given** I am on the login page (`/login`)
**When** I enter my credentials and submit
**Then** The login form includes:
- Email input (validated format)
- Password input (masked)
- "Remember me" checkbox (optional, extends session to 30 days)
- "Forgot password?" link
**And** When I submit valid credentials:
- Supabase Auth validates my email and password
- A session is created with secure cookies
- My profile and roles are fetched from database
- Middleware checks `deleted_at IS NULL` on my profile
- I am redirected to my role-specific dashboard
**And** When I submit invalid credentials:
- I see error: "Invalid email or password"
- Form doesn't reveal whether email exists (security)
- Rate limiting prevents brute force (max 5 attempts per 15 min)
**And** If my account has `deleted_at IS NOT NULL`:
- I see: "Your account has been deactivated. Please contact support."
- I cannot log in
**And** If my account has `pending_parental_consent` status:
- I see: "Your account is pending parental consent."
- I cannot log in until consent is granted
**And** The login page follows accessibility basics (UXR12)
**And** First 30 seconds feel safe and simple (UXR16)

## Requirements Covered

- FR2: Users can authenticate securely
- FR6: Users can access role-specific dashboards
- NFR14: Session tokens securely generated and validated
- NFR15: API endpoints require authentication
- UXR16: First 30 seconds feel safe/simple

## UI Wireframe

```
┌─────────────────────────────────────────────────────────────┐
│                    AI Made for All                           │
│                    [Logo]                                     │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                                                               │
│                    Welcome Back                               │
│            Continue your AI learning journey                  │
│                                                               │
│  ┌─────────────────────────────────────────────────┐        │
│  │ Email Address                                    │        │
│  │ [________________________]                       │        │
│  └─────────────────────────────────────────────────┘        │
│                                                               │
│  ┌─────────────────────────────────────────────────┐        │
│  │ Password                          Forgot password?│       │
│  │ [________________________]                       │        │
│  └─────────────────────────────────────────────────┘        │
│                                                               │
│  □ Remember me for 30 days                                   │
│                                                               │
│              ┌──────────────────────┐                        │
│              │       Log In         │                        │
│              └──────────────────────┘                        │
│                                                               │
│         ───────────────────────────────────                  │
│             New to AI Made for All?                          │
│                                                               │
│              ┌──────────────────────┐                        │
│              │   Create Account     │                        │
│              └──────────────────────┘                        │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Centered card layout with gradient background
- Logo and welcoming header
- Email and password inputs
- "Forgot password?" link next to password field
- "Remember me" checkbox
- Primary CTA button (Log In)
- Divider with "New to AI Made for All?" text
- Secondary CTA button (Create Account) for new users
- Accessible: Keyboard navigation, ARIA labels, WCAG AA contrast

## Implementation Notes

- Create `/login` page
- Integrate with Supabase Auth
- Implement rate limiting
- Check account status (deleted_at, parental consent)
- Redirect to role-specific dashboard
