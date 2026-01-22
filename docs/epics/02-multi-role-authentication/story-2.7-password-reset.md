# Story 2.7: Password Reset Flow

**Epic:** Epic 2 - Multi-Role Authentication System

**User Story:**

As a **user who forgot my password**,
I want **to reset my password via email**,
So that **I can regain access to my account**.


## Acceptance Criteria

**Given** I am on the login page
**When** I click "Forgot password?"
**Then** I am taken to the password reset page (`/reset-password`)
**And** I enter my email address
**And** When I submit:
- Supabase Auth sends a password reset email
- Email contains unique reset link (token expires in 1 hour)
- I see: "If an account exists, you'll receive a reset link shortly"
- Message doesn't reveal whether email exists (security)
**And** When I click the reset link in email:
- I am taken to a password reset form
- I enter new password (validated: minimum 8 characters)
- I confirm the new password (must match)
- I submit the form
**And** When password is successfully reset:
- My password is updated in Supabase Auth (hashed per NFR13)
- All existing sessions are invalidated (security)
- I am redirected to login page with success message
- I can log in with new password
**And** Error handling:
- Expired token: "This reset link has expired."
- Invalid token: "Invalid reset link."
- Passwords don't match: "Passwords do not match"
- Weak password: "Password must be at least 8 characters"
**And** Rate limiting prevents abuse (max 3 reset requests per hour)

## Requirements Covered

- FR8: Users can reset forgotten passwords
- FR90: Admins can handle password reset escalations
- NFR13: Authentication credentials hashed with bcrypt or Argon2

## UI Wireframe

```
┌─────────────────────────────────────────────┐
│    Reset Your Password                      │
├─────────────────────────────────────────────┤
│                                             │
│  [Logo]    AI Made For All                 │
│                                             │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│                                             │
│  Forgot your password? No worries!         │
│                                             │
│  Enter your email address and we'll send   │
│  you a link to reset your password.        │
│                                             │
│  Email Address *                           │
│  ┌─────────────────────────────────┐       │
│  │ your.email@example.com          │       │
│  └─────────────────────────────────┘       │
│                                             │
│  [validation error message area]           │
│                                             │
│  ┌─────────────────────────────────┐       │
│  │   Send Reset Link               │       │
│  └─────────────────────────────────┘       │
│                                             │
│  Remember your password? Sign in           │
│                                             │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│    Email Sent Confirmation                  │
├─────────────────────────────────────────────┤
│                                             │
│  [✓] Check Your Email                      │
│                                             │
│  If an account exists with that email,     │
│  you'll receive a password reset link      │
│  shortly.                                   │
│                                             │
│  Didn't receive the email?                 │
│  • Check your spam folder                  │
│  • Try again in a few minutes              │
│  • Contact support if issues persist       │
│                                             │
│  ┌─────────────────────────────────┐       │
│  │   Back to Login                 │       │
│  └─────────────────────────────────┘       │
│                                             │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│    Create New Password                      │
├─────────────────────────────────────────────┤
│                                             │
│  [Logo]    AI Made For All                 │
│                                             │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│                                             │
│  Set Your New Password                     │
│                                             │
│  New Password *                            │
│  ┌─────────────────────────────────┐       │
│  │ ••••••••••••                    │ [👁]  │
│  └─────────────────────────────────┘       │
│                                             │
│  Password Requirements:                    │
│  [✓] At least 8 characters                 │
│  [ ] Contains a number                     │
│  [ ] Contains a special character          │
│                                             │
│  Confirm Password *                        │
│  ┌─────────────────────────────────┐       │
│  │ ••••••••••••                    │ [👁]  │
│  └─────────────────────────────────┘       │
│                                             │
│  [validation error message area]           │
│                                             │
│  ┌─────────────────────────────────┐       │
│  │   Update Password               │       │
│  └─────────────────────────────────┘       │
│                                             │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│    Password Reset Success                   │
├─────────────────────────────────────────────┤
│                                             │
│  [✓] Password Updated!                     │
│                                             │
│  Your password has been successfully       │
│  changed. You can now sign in with your    │
│  new password.                              │
│                                             │
│  For security, all other sessions have     │
│  been logged out.                           │
│                                             │
│  ┌─────────────────────────────────┐       │
│  │   Sign In Now                   │       │
│  └─────────────────────────────────┘       │
│                                             │
└─────────────────────────────────────────────┘
```

**Key UI Elements:**
- Four-stage password reset flow with clear progression
- Stage 1: Email input form with simple, reassuring messaging
- Stage 2: Confirmation screen with helpful troubleshooting tips
- Stage 3: New password creation with live validation indicators
- Stage 4: Success confirmation with next steps
- Password visibility toggle (eye icon) for better UX
- Real-time password strength indicators with checkmarks
- Clear validation error messaging throughout
- Primary action buttons at each stage
- Link back to login page
- Security messaging about session invalidation
- Clean, centered layout with consistent spacing
- Warm, supportive color scheme reducing password reset anxiety

## Implementation Notes

- Create `/reset-password` page
- Integrate with Supabase Auth password reset
- Implement validation and error handling
- Add rate limiting
- Invalidate existing sessions on reset
