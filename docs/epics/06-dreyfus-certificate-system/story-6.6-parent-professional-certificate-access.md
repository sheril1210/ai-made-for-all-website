# Story 6.6: Parent & Professional Certificate Access

**Epic:** Epic 6 - Dreyfus Progression & Certificate System

As a **parent or professional**,
I want **to view and download certificates relevant to my role**,
So that **I can track my child's progress (parent) or showcase my own achievements (professional)**.

**Acceptance Criteria:**

**Given** I am logged in as a **parent** with linked child accounts
**When** I navigate to `/parent/children/{child_id}/certificates`
**Then** I see all certificates earned by my child with:
- Course title
- Completion date
- Dreyfus stage
- "View" and "Download" buttons (same functionality as student view)

**And** Parent can download child certificates
**And** Parent can view verification URL
**And** Parent cannot delete or revoke certificates (read-only access)

**Given** I am logged in as a **professional**
**When** I navigate to `/my-learning/certificates`
**Then** I see my own certificates (same interface as student view)
**And** Professional certificates may have additional branding (e.g., "Professional Development" label)

**And** RLS policy ensures:
- Parents can only access certificates of their linked children
- Professionals can only access their own certificates
- Service role can access all certificates (for admin support)

---
