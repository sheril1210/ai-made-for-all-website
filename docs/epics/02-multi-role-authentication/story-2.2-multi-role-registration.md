# Story 2.2: Multi-Role Registration Flow with Role Selection

**Epic:** Epic 2 - Multi-Role Authentication System

**User Story:**

As a **new user**,
I want **to register with email/password and select my role**,
So that **I can create an account appropriate for my user type**.

## Acceptance Criteria

**Given** I am on the registration page (`/signup`)
**When** I complete the registration form
**Then** The registration form includes:
- Email input (validated format)
- Password input (minimum 8 characters, validated)
- Confirm password input (must match)
- Full name input (required)
- Role selection (radio buttons or dropdown):
  - Student
  - Teacher
  - Parent
  - Professional
**And** When I submit valid registration data
**Then** A new user is created in Supabase Auth (`auth.users`)
**And** A profile is created in the `profiles` table with `full_name`
**And** The selected role is assigned via the `profile_roles` table
**And** I am automatically logged in after successful registration
**And** I am redirected to a role-specific onboarding page
**And** Form validation errors are displayed clearly:
- "Email already in use"
- "Password too weak"
- "Passwords do not match"
- "Please select a role"
**And** The UI follows accessibility basics (keyboard navigation, ARIA labels, color contrast per UXR12)

## Requirements Covered

- FR1: Users can create accounts with role selection
- FR2: Users can authenticate securely
- NFR13: Authentication credentials must be hashed using bcrypt or Argon2
- UXR16: First 30 seconds feel safe/simple

## UI Wireframe

```
┌─────────────────────────────────────────────────────────────┐
│                    AI Made for All                           │
│                    [Logo]                                     │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                                                               │
│                 Join AI Made for All                          │
│             Start your AI literacy journey today              │
│                                                               │
│  ┌─────────────────────────────────────────────────┐        │
│  │ Full Name                                        │        │
│  │ [________________________]                       │        │
│  └─────────────────────────────────────────────────┘        │
│                                                               │
│  ┌─────────────────────────────────────────────────┐        │
│  │ Email Address                                    │        │
│  │ [________________________]                       │        │
│  └─────────────────────────────────────────────────┘        │
│                                                               │
│  ┌─────────────────────────────────────────────────┐        │
│  │ Password                                         │        │
│  │ [________________________]                       │        │
│  │ Min. 8 characters                                │        │
│  └─────────────────────────────────────────────────┘        │
│                                                               │
│  ┌─────────────────────────────────────────────────┐        │
│  │ Confirm Password                                 │        │
│  │ [________________________]                       │        │
│  └─────────────────────────────────────────────────┘        │
│                                                               │
│  I am a...                                                   │
│                                                               │
│  ┌─────────────────────────────────────────────────┐        │
│  │ ○ Student - Learning AI concepts                │        │
│  └─────────────────────────────────────────────────┘        │
│  ┌─────────────────────────────────────────────────┐        │
│  │ ○ Teacher - Teaching AI literacy                │        │
│  └─────────────────────────────────────────────────┘        │
│  ┌─────────────────────────────────────────────────┐        │
│  │ ○ Parent - Supporting my child's learning       │        │
│  └─────────────────────────────────────────────────┘        │
│  ┌─────────────────────────────────────────────────┐        │
│  │ ○ Professional - Advancing my career with AI    │        │
│  └─────────────────────────────────────────────────┘        │
│                                                               │
│              ┌──────────────────────┐                        │
│              │   Create Account     │                        │
│              └──────────────────────┘                        │
│                                                               │
│         Already have an account? Log in                      │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Centered card layout with gradient background
- Logo and welcoming header
- Form inputs with clear labels
- Role selection with radio buttons showing descriptions
- Primary CTA button (Create Account)
- Login link for existing users
- Accessible: Keyboard navigation, ARIA labels, WCAG AA contrast

## Implementation Notes

- Create `/signup` page with form
- Use Zod for validation
- Integrate with Supabase Auth
- Create profile and role assignment in transaction
