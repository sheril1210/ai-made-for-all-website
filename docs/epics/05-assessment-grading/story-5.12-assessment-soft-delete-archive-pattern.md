# Story 5.12: Assessment Soft Delete & Archive Pattern

**Epic:** Epic 5 - Assessment System & Grading

As a **teacher or admin**,
I want **to archive old assessments instead of deleting them**,
So that **student records remain intact for compliance and historical reference**.

**Acceptance Criteria:**

**Given** I am a teacher or admin
**When** I want to remove an assessment from active use
**Then** I use soft delete pattern:
  - Update `assessments.deleted_at = now()`
  - Assessment no longer appears in student course view
  - Assessment no longer appears in teacher active assessment list

**And** Soft-deleted assessments:
  - Remain accessible via "Archived Assessments" section in teacher dashboard
  - Student assessment attempts and answers remain fully accessible (never deleted)
  - Results pages continue to work for students who took the assessment
  - All historical data remains for compliance (FERPA)

**When** Viewing archived assessments
**Then** I can:
  - View all student attempts and grades (read-only)
  - Restore assessment (`deleted_at = NULL`) if needed
  - Export assessment data to CSV

**And** RLS policies enforce:
  - Students can still SELECT their own attempts/answers even if assessment is soft-deleted
  - Teachers can SELECT soft-deleted assessments for their courses
  - New attempts cannot be created for soft-deleted assessments

**And** Cascade behavior:
  - Soft-deleting an assessment does NOT cascade to questions, attempts, or answers
  - All related records remain active for auditability
  - Questions inherit soft-delete status from parent assessment (filter in queries)

---
