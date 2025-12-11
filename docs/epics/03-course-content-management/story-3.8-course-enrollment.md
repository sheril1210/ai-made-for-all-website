# Story 3.8: Course Enrollment with Prerequisites

**Epic:** Epic 3 - Course Content Management & Catalog

**User Story:**
As a **user**, I want **to enroll in a course**, So that **I can start learning and track my progress**.

## Acceptance Criteria

**Given** I am authenticated and viewing course detail
**When** I click "Enroll in Course"
**Then** System checks: Prerequisites (all must be completed), Age appropriateness (warning only), Dreyfus stage (optional warning)
**And** If checks pass: creates enrollment record (`user_id`, `course_id`, `enrolled_at = now()`, `status = 'active'`, `progress_percentage = 0`), shows success message, redirects to first module
**And** Unique constraint enforces one enrollment per user per course (`deleted_at IS NULL`)
**And** If already enrolled: shows "You're already enrolled" with "Continue Course" button
**And** Enrollment analytics logged
**And** Soft-delete enrollment preserves progress for re-enrollment
**And** Teacher/Parent visibility via RLS
**And** Accessibility: keyboard accessible, modal navigation, focus management, ARIA labels
**And** Error handling with clear messages and retry option

## Requirements Covered
- FR14: Enroll in age/stage-appropriate courses
- FR24: Dreyfus stage prerequisite enforcement
