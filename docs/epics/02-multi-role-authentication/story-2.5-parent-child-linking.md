# Story 2.5: Parent-Child Account Linking

**Epic:** Epic 2 - Multi-Role Authentication System

**User Story:**

As a **parent**,
I want **to link my account to my child's student account**,
So that **I can monitor their progress and manage their learning**.

## Acceptance Criteria

**Given** I am a registered parent user
**When** I navigate to the "Link Child Account" page
**Then** A new `parent_child_links` table is created (if not exists):
- `id`, `parent_id`, `child_id`, `relationship`, `linked_at`, `status`
- `created_at`, `updated_at`, `deleted_at` (soft delete)
**And** I can link a child by:
- Option 1: Entering my child's email (if they have an account)
- Option 2: Creating a new student account for my child
**And** If I link an existing child account:
- I enter the child's email address
- An invitation is sent to the child's email
- The child must accept the link request
- Upon acceptance, link status changes from 'pending' to 'active'
**And** If I create a new child account:
- I enter child's information (name, date of birth)
- A student account is created
- Parent-child link is created immediately with `status = 'active'`
- If child is under 13, parental consent is automatically granted
**And** Once linked (status = 'active'):
- I can view my child's profile in my parent dashboard
- I can see my child's learning progress (read-only)
- I can download my child's certificates
- I receive notifications about my child's activities (FR106)
**And** RLS policies enforce parent compliance visibility (FR91-96, COPPA/FERPA)
**And** Parents query masked views, not raw tables (FR96)

## Requirements Covered

- FR4: System can link parent accounts to child student accounts
- FR35: Parents can view child's learning progress and activity
- FR65: Parents can view and download child's certificates
- FR96: System can restrict parent access to age-inappropriate content
- NFR20: Parent access to review child's data

## Implementation Notes

- Create parent_child_links table with soft delete
- Implement linking workflows (existing/new)
- Create masked views for parent access
- Enforce field masking (hide email, demographics)

## UI Wireframe

```
┌────────────────────────────────────────────────────────────────┐
│  Parent Dashboard                      [Profile] [Settings] [≡] │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Link Your Child's Account                   │  │
│  │                                                          │  │
│  │  Monitor your child's learning progress and support      │  │
│  │  their AI education journey.                             │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  Choose how to link your child:                                │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Option 1: Link Existing Student Account                │  │
│  │                                                          │  │
│  │  If your child already has an account on the platform   │  │
│  │                                                          │  │
│  │  Child's Email Address                                   │  │
│  │  ┌────────────────────────────────────────┐             │  │
│  │  │ child@example.com                      │             │  │
│  │  └────────────────────────────────────────┘             │  │
│  │                                                          │  │
│  │  [i] We'll send your child a link request. They must    │  │
│  │      accept before you can view their progress.         │  │
│  │                                                          │  │
│  │  ┌──────────────────────────┐                           │  │
│  │  │  Send Link Request       │                           │  │
│  │  └──────────────────────────┘                           │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ━━━━━━━━━━━━━━━━━━━━  OR  ━━━━━━━━━━━━━━━━━━━━               │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Option 2: Create New Student Account for My Child      │  │
│  │                                                          │  │
│  │  If your child doesn't have an account yet              │  │
│  │                                                          │  │
│  │  Child's Full Name *                                     │  │
│  │  ┌────────────────────────────────────────┐             │  │
│  │  │                                        │             │  │
│  │  └────────────────────────────────────────┘             │  │
│  │                                                          │  │
│  │  Date of Birth *                                         │  │
│  │  ┌──────┐  ┌──────┐  ┌──────┐                           │  │
│  │  │ MM   │  │ DD   │  │ YYYY │                           │  │
│  │  └──────┘  └──────┘  └──────┘                           │  │
│  │                                                          │  │
│  │  Child's Email (Optional)                                │  │
│  │  ┌────────────────────────────────────────┐             │  │
│  │  │                                        │             │  │
│  │  └────────────────────────────────────────┘             │  │
│  │                                                          │  │
│  │  [i] Account will be created immediately. If your       │  │
│  │      child is under 13, parental consent is auto-       │  │
│  │      matically granted.                                 │  │
│  │                                                          │  │
│  │  ┌──────────────────────────┐                           │  │
│  │  │  Create & Link Account   │                           │  │
│  │  └──────────────────────────┘                           │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Currently Linked Children                               │  │
│  │                                                          │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  Sarah Johnson         │  Age 12  │  Status: Active │  │  │
│  │  │  Linked: Dec 1, 2025   │  [View Progress] [Manage]  │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                                                          │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  Michael Johnson       │  Age 15  │  Status: Pending│  │  │
│  │  │  Sent: Dec 10, 2025    │  [Resend Request] [Cancel] │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
└────────────────────────────────────────────────────────────────┘

CONFIRMATION MODAL (After Sending Link Request):
┌──────────────────────────────────────────────────┐
│                                                   │
│  ✓  Link Request Sent                            │
│                                                   │
│  We've sent an invitation to child@example.com   │
│                                                   │
│  Your child will receive an email with a link    │
│  to accept your connection request.              │
│                                                   │
│  Once they accept, you'll be able to view        │
│  their learning progress and certificates.       │
│                                                   │
│  ┌──────────────┐                                │
│  │     OK       │                                │
│  └──────────────┘                                │
│                                                   │
└──────────────────────────────────────────────────┘

CONFIRMATION MODAL (After Creating New Account):
┌──────────────────────────────────────────────────┐
│                                                   │
│  ✓  Child Account Created & Linked               │
│                                                   │
│  Sarah's account has been successfully created   │
│  and linked to your parent account.              │
│                                                   │
│  Account Details:                                │
│  • Name: Sarah Johnson                           │
│  • Age: 12 years old                             │
│  • Status: Active                                │
│                                                   │
│  [i] Since Sarah is under 13, COPPA parental     │
│      consent has been automatically granted.     │
│                                                   │
│  ┌──────────────────┐  ┌─────────────────┐      │
│  │  View Dashboard  │  │      Done       │      │
│  └──────────────────┘  └─────────────────┘      │
│                                                   │
└──────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Parent dashboard page with clear title and description
- Two distinct linking options presented as separate cards
- **Option 1 (Link Existing):** Email input with send request button
- **Option 2 (Create New):** Full form with name, DOB, optional email
- Info banners explaining each process
- "Currently Linked Children" section showing existing connections
- Status indicators (Active, Pending) for each linked child
- Action buttons (View Progress, Manage, Resend Request, Cancel)
- Confirmation modals for both workflows
- COPPA notice for under-13 children
- Clean, parent-friendly interface with warm colors
- Accessible: keyboard navigation, ARIA labels, clear focus states
