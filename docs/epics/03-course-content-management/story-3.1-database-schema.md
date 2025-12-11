# Story 3.1: Database Schema for Courses, Modules & Enrollments

**Epic:** Epic 3 - Course Content Management & Catalog

**User Story:**
As a **developer**, I want **database tables for courses, modules, and enrollments with soft delete**, So that **admins can create content and users can enroll while maintaining data integrity**.

## Acceptance Criteria

**Given** The foundational database exists
**When** I create course management schema
**Then** The following tables are created with soft delete:

### Tables:
1. **courses**: id, title, slug, description, short_description, dreyfus_stage, age_group[], region[], thumbnail_url, status, created_by, created_at, updated_at, published_at, deleted_at
2. **modules**: id, course_id, title, slug, description, sequence, content_type, content_url, estimated_duration, created_at, updated_at, deleted_at
3. **course_prerequisites**: id, course_id, prerequisite_course_id, created_at
4. **enrollments**: id, user_id, course_id, enrolled_at, completed_at, progress_percentage, last_accessed_at, status, created_at, updated_at, deleted_at

**And** RLS policies enforce published course visibility and enrollment access
**And** Performance indexes created on key fields
**And** Soft delete pattern documented in migration

## Requirements Covered
- FR12-18, FR79-86: Course and enrollment management
- AR34: Soft delete pattern
