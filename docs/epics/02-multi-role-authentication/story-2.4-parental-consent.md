# Story 2.4: Parental Consent Workflow (COPPA Compliance)

**Epic:** Epic 2 - Multi-Role Authentication System

**User Story:**

As a **student under 13 years old**,
I want **my parent to provide consent for my account**,
So that **I can use the platform in compliance with COPPA regulations**.

## Acceptance Criteria

**Given** I am a student under 13 years old who completed registration
**When** I reach the parental consent step
**Then** I am prompted to enter my parent's email address
**And** A new `parental_consents` table is created (if not exists):
- `id`, `student_id`, `parent_email`, `parent_name`
- `consent_given_at`, `consent_token`, `token_expires_at`, `created_at`
- Note: NO `deleted_at` - immutable compliance record
**And** An email is sent to my parent with consent form link
**And** My account status is set to `pending_parental_consent`
**And** I cannot access the platform until consent is provided
**And** When my parent clicks the consent link:
- They see a consent form explaining data collection
- They must check "I consent" and provide their name
- They submit the consent form
**And** When consent is granted:
- My account status changes to `active`
- `consent_given_at` is set to current timestamp
- I receive an email: "Your account is now active!"
- I can log in and access the platform
**And** If consent is not provided within 7 days:
- My account remains `pending_parental_consent`
- I can request a new consent email
**And** RLS policies enforce age-appropriate content access

## Requirements Covered

- FR9: System can require parental consent for students under 13 (COPPA)
- FR92: System can collect and manage parental consent for students under 13
- NFR18: Parental consent must be collected and verified
- NFR60: Parental consent must be collected for students under 13
- NFR61: Only necessary data collected for students under 13

## UI Wireframe

```
┌─────────────────────────────────────────────┐
│    Parental Consent Form                    │
├─────────────────────────────────────────────┤
│                                             │
│  [🛡️] COPPA Compliance Notice              │
│                                             │
│  Hi [Student Name]!                         │
│                                             │
│  Because you're under 13, we need your     │
│  parent's permission to continue.          │
│                                             │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│                                             │
│  Parent's Email Address *                  │
│  ┌─────────────────────────────────┐       │
│  │ parent@example.com              │       │
│  └─────────────────────────────────┘       │
│                                             │
│  [i] We'll send your parent a consent      │
│      form. They need to approve before     │
│      you can use the platform.             │
│                                             │
│  What happens next:                        │
│  1. We'll email your parent                │
│  2. They review and sign the form          │
│  3. You'll get an email when approved      │
│  4. You can start learning!                │
│                                             │
│  ┌─────────────────────────────────┐       │
│  │   Send Consent Request          │       │
│  └─────────────────────────────────┘       │
│                                             │
│  [status indicator area]                   │
│                                             │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│    Parent Consent Landing Page              │
├─────────────────────────────────────────────┤
│                                             │
│  [Logo]    AI Made For All                 │
│                                             │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│                                             │
│  Parental Consent Request                  │
│                                             │
│  Your child [Student Name] wants to join   │
│  AI Made For All to learn about AI.        │
│                                             │
│  ┌───────────────────────────────────┐     │
│  │ What We Collect                   │     │
│  │ • Name and email                  │     │
│  │ • Age group (no exact birthdate)  │     │
│  │ • Learning progress               │     │
│  │ • Course enrollment               │     │
│  └───────────────────────────────────┘     │
│                                             │
│  ┌───────────────────────────────────┐     │
│  │ How We Protect Your Child         │     │
│  │ • COPPA compliant                 │     │
│  │ • No third-party marketing        │     │
│  │ • Minimal data collection         │     │
│  │ • You can review/delete anytime   │     │
│  └───────────────────────────────────┘     │
│                                             │
│  Parent's Full Name *                      │
│  ┌─────────────────────────────────┐       │
│  │                                 │       │
│  └─────────────────────────────────┘       │
│                                             │
│  ☐ I consent to my child's account         │
│     and data collection as described       │
│                                             │
│  ┌─────────────────────────────────┐       │
│  │    Grant Consent                │       │
│  └─────────────────────────────────┘       │
│                                             │
│  View full privacy policy | Contact us     │
│                                             │
└─────────────────────────────────────────────┘
```

**Key UI Elements:**
- Student-facing form with friendly, age-appropriate language
- Clear explanation of process with numbered steps
- Parent email input with validation
- Security icon and COPPA notice for trust
- Parent consent landing page with comprehensive information
- Two-panel information boxes explaining data collection and protection
- Checkbox consent mechanism (required before submission)
- Parent's name field for record-keeping
- Primary action button: "Grant Consent" / "Send Consent Request"
- Links to privacy policy and support
- Warm, trustworthy design with clear visual hierarchy
- Status indicator showing email sent/pending/approved states

## Implementation Notes

- Create parental_consents table (immutable)
- Send consent email with unique token
- Create consent form page
- Update account status upon consent
