# Story 6.3: Dreyfus Stage Prerequisite Enforcement

**Epic:** Epic 6 - Dreyfus Progression & Certificate System

As a **system**,
I want **to enforce Dreyfus stage prerequisites when students attempt to enroll in courses**,
So that **students progress through skill stages sequentially and build foundational knowledge**.

**Acceptance Criteria:**

**Given** A course has a `dreyfus_stage` field set (e.g., 'intermediate')
**When** A student with `current_stage = 'beginner'` attempts to enroll in an Intermediate course
**Then** Enrollment is blocked
**And** Error message appears: "You need to reach Intermediate stage before enrolling in this course. Complete 2 Beginner courses and pass 4 assessments to unlock."

**When** A student with `current_stage = 'intermediate'` attempts to enroll in an Intermediate course
**Then** Enrollment succeeds (stage requirement met)

**When** A student attempts to enroll in a Beginner course
**Then** Enrollment always succeeds (no prerequisites for Beginner)

**When** Viewing the course catalog
**Then** Courses above my current stage are visually marked:
  - Badge: "🔒 Intermediate Required"
  - Course card has reduced opacity (70%)
  - "View Requirements" link shows stage advancement criteria

**And** Prerequisite check happens at multiple layers:
  - Client-side: UI disables "Enroll" button + shows warning
  - API route: Server-side validation before creating enrollment
  - Database RLS: Policy prevents enrollment insert if stage mismatch

**And** Edge case handling:
  - If a student's stage is manually downgraded by admin, existing enrollments remain accessible (no retroactive blocking)
  - If course `dreyfus_stage` is changed after enrollment, existing students are not affected

---
