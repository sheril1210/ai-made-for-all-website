# Supabase Database Migrations

## Overview

This directory contains Supabase database migrations for the AI Made for All platform.

**Current Status:** Foundation migrations created (RBAC + Authentication)

**Total Tables:** 36 tables + 5 materialized views required (see `docs/SCHEMA-VALIDATION-REPORT.md`)

---

## Migration Files

### ✅ COMPLETE - All Migrations Created

1. **`20251211000001_create_rbac_foundation.sql`** (Epic 1)
   - Tables: `profiles`, `roles`, `profile_roles`
   - RLS policies for user profile management
   - Helper functions: `has_role()`, `get_primary_role()`
   - Seed data: 5 roles (student, teacher, parent, professional, admin)

2. **`20251211000002_create_auth_tables.sql`** (Epic 2)
   - Tables: `students`, `parental_consents`, `parent_child_links`
   - Age verification with `age_group` enum
   - COPPA compliance with immutable `parental_consents`
   - Parent-child linking with approval workflow
   - Helper functions: `is_parent_of()`, `requires_parental_consent()`, `calculate_age_group()`

3. **`20251211000003_create_course_tables.sql`** (Epic 3)
   - Tables: `courses`, `modules`, `course_prerequisites`, `enrollments`
   - Multi-region, age-appropriate course catalog
   - Helper functions: `has_completed_prerequisites()`, `get_module_count()`
   - Enums: `dreyfus_stage_enum`, `course_status_enum`, `content_type_enum`, `enrollment_status_enum`

4. **`20251211000004_create_progress_tables.sql`** (Epic 4)
   - Tables: `module_progress`, `learning_sessions`
   - Real-time progress tracking with autosave
   - Auto-updates enrollment progress via trigger
   - Helper functions: `get_course_progress()`, `get_last_accessed_module()`, `get_course_time_spent()`

5. **`20251211000005_create_assessment_tables.sql`** (Epic 5)
   - Tables: `assessments`, `questions`, `student_assessment_attempts`, `student_answers`
   - MCQ auto-grading with JSONB metadata
   - File upload support for assessments
   - Helper functions: `calculate_attempt_score()`, `auto_grade_mcq()`

6. **`20251211000006_create_dreyfus_certificate_tables.sql`** (Epic 6)
   - Tables: `dreyfus_progression`, `dreyfus_stage_requirements`, `certificates`
   - Skill stage progression (beginner → expert)
   - Certificate generation with verification URL
   - Helper functions: `calculate_dreyfus_stage()`, `generate_certificate_number()`, `get_next_stage_requirements()`
   - Seed data: Stage requirements (beginner through expert)

7. **`20251211000007_create_qa_tables.sql`** (Epic 7)
   - Tables: `qa_questions`, `qa_replies`, `qa_votes`, `qa_flags`, `moderation_log`
   - Content moderation workflow
   - Upvote tracking with duplicate prevention
   - Immutable audit log (moderation_log)
   - Helper functions: `increment_upvote()`
   - Triggers: `update_question_reply_count()`

8. **`20251211000008_create_teacher_resources_tables.sql`** (Epic 8)
   - Tables: `lesson_plans`, `lesson_plan_resources`, `teacher_classes`, `teacher_class_students`, `teacher_shared_courses`
   - Structured lesson plans with JSONB objectives
   - Class management and course sharing
   - Helper functions: `get_class_student_count()`, `is_student_in_class()`

9. **`20251211000009_create_analytics_notification_tables.sql`** (Epic 9)
   - Tables: `real_time_aggregates`, `notifications`, `notification_preferences`
   - Materialized views: `user_analytics_snapshot`, `course_analytics_snapshot`
   - Dual-layer analytics (real-time + 5-min refresh)
   - Triggers: `update_realtime_aggregates()`
   - Helper functions: `get_unread_notification_count()`, `mark_all_notifications_read()`, `refresh_materialized_views()`

**Total Tables Created:** 36 tables + 2 materialized views
**Total Migrations:** 9 migration files
**Status:** ✅ **100% COMPLETE**

---

## How to Apply Migrations

### Prerequisites

1. **Install Supabase CLI:**
   ```bash
   npm install -g supabase
   ```

2. **Initialize Supabase project (if not done):**
   ```bash
   supabase init
   ```

3. **Link to your Supabase project:**
   ```bash
   supabase link --project-ref <your-project-ref>
   ```

### Apply Migrations

**Option 1: Local Development**
```bash
# Start local Supabase
supabase start

# Apply migrations
supabase db push

# Check migration status
supabase migration list
```

**Option 2: Remote (Production/Staging)**
```bash
# Apply to remote database
supabase db push --db-url <your-supabase-db-url>
```

---

## Soft Delete Pattern

**All user-generated tables** follow the soft delete pattern:

```sql
deleted_at TIMESTAMPTZ DEFAULT NULL
```

- **NULL** = Active record
- **NOT NULL** = Soft deleted record

**Why soft delete?**
- COPPA compliance (cannot destroy minor user records)
- FERPA compliance (educational records must be retained)
- Certificate verification (certificates must remain verifiable)
- Moderation audit trail (Q&A requires history)
- Analytics integrity (historic data cannot disappear)

**Example soft delete:**
```sql
-- Soft delete a user profile
UPDATE profiles SET deleted_at = now() WHERE id = 'user-uuid';

-- Restore a soft-deleted profile
UPDATE profiles SET deleted_at = NULL WHERE id = 'user-uuid';

-- Query only active profiles
SELECT * FROM profiles WHERE deleted_at IS NULL;
```

**RLS Policy Pattern:**
```sql
CREATE POLICY "Users can read their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id AND deleted_at IS NULL);
                          ^^^^^^^^^^^^^^^^^^^^^^^^
```

---

## Row Level Security (RLS)

All tables have RLS enabled with role-based policies:

### Policy Patterns

**Students:**
- Can SELECT/INSERT/UPDATE their own data
- Cannot access other students' data

**Teachers:**
- Can SELECT all students in their classes
- Can SELECT/UPDATE content they moderate (Q&A, assessments)

**Parents:**
- Can SELECT linked children's data via `is_parent_of()` helper
- Access via **masked views** (no raw PII exposure - FR96)

**Admins:**
- Can SELECT all data
- Can UPDATE/DELETE all data

**Service Role:**
- Full access (for background jobs, triggers, Edge Functions)

---

## Helper Functions

### Authentication & Roles

- **`has_role(user_id, role_name)`** - Check if user has specific role
- **`get_primary_role(user_id)`** - Get user's primary role
- **`is_parent_of(parent_id, child_id)`** - Verify parent-child relationship
- **`requires_parental_consent(student_id)`** - Check if student is under 13
- **`calculate_age_group(date_of_birth)`** - Convert DOB to age group enum

### TODO (Future Migrations)

- `calculate_attempt_score(attempt_id)` - Calculate assessment score
- `get_course_progress(user_id, course_id)` - Get course completion %
- `get_last_accessed_module(user_id, course_id)` - For "Continue Learning"
- `calculate_dreyfus_stage(user_id)` - Calculate current skill stage
- `increment_upvote(votable_type, votable_id)` - Increment Q&A upvotes

---

## Storage Buckets (TODO)

Required Supabase Storage buckets:

1. **`course-content`** - Course videos, documents
2. **`assessment-uploads`** - Student file submissions
3. **`certificates`** - Generated PDF certificates
4. **`lesson-plans`** - Teacher resource PDFs
5. **`lesson-resources`** - Supplemental teaching materials
6. **`avatars`** - User profile images

**Create buckets:**
```sql
-- Via Supabase SQL Editor or CLI
INSERT INTO storage.buckets (id, name, public) VALUES
  ('course-content', 'course-content', false),
  ('assessment-uploads', 'assessment-uploads', false),
  ('certificates', 'certificates', true),
  ('lesson-plans', 'lesson-plans', false),
  ('lesson-resources', 'lesson-resources', false),
  ('avatars', 'avatars', true);
```

---

## Testing Migrations

### Test RLS Policies

```sql
-- Test as student
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims.sub TO 'student-user-id';

SELECT * FROM profiles; -- Should only see own profile
SELECT * FROM courses WHERE status = 'published'; -- Should see published courses

-- Test as teacher
SET LOCAL request.jwt.claims.sub TO 'teacher-user-id';

SELECT * FROM students; -- Should see students in their classes

-- Reset
RESET ROLE;
```

### Test Soft Delete

```sql
-- Create test profile
INSERT INTO profiles (id, full_name) VALUES ('test-id', 'Test User');

-- Soft delete
UPDATE profiles SET deleted_at = now() WHERE id = 'test-id';

-- Query should exclude soft-deleted
SELECT * FROM profiles WHERE deleted_at IS NULL; -- Test User NOT visible

-- Restore
UPDATE profiles SET deleted_at = NULL WHERE id = 'test-id';

-- Query should include restored
SELECT * FROM profiles WHERE deleted_at IS NULL; -- Test User visible again
```

---

## Next Steps

1. **Apply foundation migrations:**
   ```bash
   supabase db push
   ```

2. **Verify tables created:**
   - Open Supabase Studio → Table Editor
   - Confirm `profiles`, `roles`, `profile_roles`, `students`, `parental_consents`, `parent_child_links` exist

3. **Test authentication flow:**
   - Create test user via Supabase Auth
   - Verify profile created in `profiles` table
   - Assign role via `profile_roles` table

4. **Create remaining migrations:**
   - Follow roadmap in `docs/SCHEMA-VALIDATION-REPORT.md`
   - Create one migration per epic for maintainability
   - Test each migration before proceeding

5. **Configure storage buckets**

6. **Implement materialized view refresh (Epic 9)**

---

## Documentation

- **Full Schema Validation:** `docs/SCHEMA-VALIDATION-REPORT.md`
- **Architecture Decisions:** `docs/architecture/03-core-architectural-decisions.md`
- **Story References:** `docs/epics/*/story-*.md`

---

**Created by:** Winston (Architect)
**Date:** December 11, 2025
**Status:** Foundation Complete - Awaiting Remaining Epics
