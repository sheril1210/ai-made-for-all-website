# Story 2.3: Student Age Verification Workflow

**Epic:** Epic 2 - Multi-Role Authentication System

**User Story:**

As a **student registering for an account**,
I want **to verify my age during registration**,
So that **the platform can apply age-appropriate policies and COPPA compliance**.

## Acceptance Criteria

**Given** I selected "Student" as my role during registration
**When** I proceed to the age verification step
**Then** I am prompted to enter my date of birth
**And** The date of birth input validates:
- Valid date format (MM/DD/YYYY or locale-appropriate)
- Date is in the past
- User is between 10-22 years old (platform age range)
**And** My age is calculated from date of birth
**And** A new `students` table is created (if not exists):
- `id` (UUID, primary key, references `profiles(id)` ON DELETE CASCADE)
- `date_of_birth` (date, not null)
- `age_group` (enum: '10-13', '14-17', '18-22', calculated)
- `created_at`, `updated_at`, `deleted_at` (soft delete)
**And** My student record is created with date of birth and calculated age group
**And** If I am under 13 years old:
- I am flagged as requiring parental consent
- I proceed to the parental consent workflow (Story 2.4)
**And** If I am 13 or older:
- I can complete registration without parental consent
- I am shown age-appropriate content based on `age_group`
**And** My data collection is minimized (COPPA compliance - NFR19)
**And** Age verification errors are user-friendly

## Requirements Covered

- FR3: System can verify user age and enforce age-appropriate access
- FR91: Age verification and age-appropriate access
- NFR17: Age verification must be performed for all student accounts
- NFR19: Data minimization for students under 13 (COPPA)

## UI Wireframe

```
┌─────────────────────────────────────────────┐
│         Age Verification Modal              │
├─────────────────────────────────────────────┤
│                                             │
│  [X]  Close                                 │
│                                             │
│  Welcome! Let's verify your age             │
│                                             │
│  Date of Birth *                            │
│  ┌──────┐  ┌──────┐  ┌──────────┐         │
│  │ MM   │  │ DD   │  │ YYYY     │         │
│  └──────┘  └──────┘  └──────────┘         │
│                                             │
│  [i] We use this to show you age-          │
│      appropriate content and ensure        │
│      COPPA compliance                      │
│                                             │
│  [validation error message area]           │
│                                             │
│  ┌─────────────────────────────────┐       │
│  │     Continue Registration       │       │
│  └─────────────────────────────────┘       │
│                                             │
│  Cancel                                     │
│                                             │
└─────────────────────────────────────────────┘
```

**Key UI Elements:**
- Modal overlay with centered dialog
- Clear heading explaining purpose
- Date of birth input with three separate fields (MM/DD/YYYY)
- Informational text explaining why age verification is needed
- Dynamic validation error display area
- Primary action button: "Continue Registration"
- Secondary action: "Cancel" link
- Close button (X) in top corner
- Warm, supportive color scheme with soft borders

## Implementation Notes

- Add date of birth field to student registration
- Calculate age and age_group
- Create students table with soft delete
- Route to parental consent if under 13
