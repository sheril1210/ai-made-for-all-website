# Database Schema Validation Report
**Project:** AI Made for All
**Date:** December 11, 2025
**Architect:** Winston

---

## Executive Summary

This report provides a comprehensive validation of the expected Supabase database schema against the documented epics, stories, and frontend designs. The analysis reveals that **NO database implementation currently exists** (no supabase folder), and this report serves as the complete blueprint for implementation.

**Status:** ❌ **CRITICAL - Database schema not implemented**

**Total Tables Required:** 36 tables + 5 materialized views
**Missing:** All tables (100%)
**Action Required:** Implement complete Supabase schema from scratch

---

## Complete Database Schema Inventory

### ✅ Epic 1: Project Initialization & Foundation

**Story 1.5: Database Foundation with RBAC**

1. **`profiles`** (User profiles)
   - `id` UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE
   - `full_name` TEXT
   - `avatar_url` TEXT
   - `created_at` TIMESTAMPTZ DEFAULT now()
   - `updated_at` TIMESTAMPTZ DEFAULT now()
   - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

2. **`roles`** (Reference data: student, teacher, parent, professional)
   - `id` UUID PRIMARY KEY
   - `name` TEXT UNIQUE NOT NULL
   - `created_at` TIMESTAMPTZ DEFAULT now()

3. **`profile_roles`** (Many-to-many join table)
   - `id` UUID PRIMARY KEY
   - `user_id` UUID REFERENCES profiles(id) ON DELETE CASCADE
   - `role_id` UUID REFERENCES roles(id) ON DELETE CASCADE
   - `created_at` TIMESTAMPTZ DEFAULT now()
   - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete
   - UNIQUE CONSTRAINT (user_id, role_id)

**Seed Data:**
```sql
INSERT INTO roles (name) VALUES ('student'), ('teacher'), ('parent'), ('professional');
```

---

### ✅ Epic 2: Multi-Role Authentication System

**Story 2.3: Student Age Verification**

4. **`students`** (Student-specific data with age verification)
   - `id` UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE
   - `date_of_birth` DATE NOT NULL
   - `age_group` ENUM('10-13', '14-17', '18-22') NOT NULL ← Calculated
   - `created_at` TIMESTAMPTZ DEFAULT now()
   - `updated_at` TIMESTAMPTZ DEFAULT now()
   - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

**Story 2.4: Parental Consent Workflow**

5. **`parental_consents`** (COPPA compliance - IMMUTABLE)
   - `id` UUID PRIMARY KEY
   - `student_id` UUID REFERENCES students(id) ON DELETE CASCADE
   - `parent_email` TEXT NOT NULL
   - `parent_name` TEXT
   - `consent_given_at` TIMESTAMPTZ
   - `consent_token` TEXT UNIQUE
   - `token_expires_at` TIMESTAMPTZ
   - `created_at` TIMESTAMPTZ DEFAULT now()
   - **NO deleted_at** ← Immutable compliance record

**Story 2.5: Parent-Child Account Linking**

6. **`parent_child_links`** (Parent-child relationships)
   - `id` UUID PRIMARY KEY
   - `parent_id` UUID REFERENCES profiles(id) ON DELETE CASCADE
   - `child_id` UUID REFERENCES profiles(id) ON DELETE CASCADE
   - `relationship` TEXT (e.g., 'parent', 'guardian', 'grandparent')
   - `status` ENUM('pending', 'active', 'rejected')
   - `linked_at` TIMESTAMPTZ
   - `created_at` TIMESTAMPTZ DEFAULT now()
   - `updated_at` TIMESTAMPTZ DEFAULT now()
   - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

---

### ✅ Epic 3: Course Content Management & Catalog

**Story 3.1: Database Schema for Courses, Modules & Enrollments**

7. **`courses`** (Course catalog)
   - `id` UUID PRIMARY KEY
   - `title` TEXT NOT NULL
   - `slug` TEXT UNIQUE NOT NULL
   - `description` TEXT
   - `short_description` TEXT
   - `dreyfus_stage` ENUM('beginner', 'intermediate', 'competent', 'proficient', 'expert')
   - `age_group` TEXT[] (array: ['10-13', '14-17', '18-22'])
   - `region` TEXT[] (array: ['UAE', 'India'])
   - `thumbnail_url` TEXT
   - `status` ENUM('draft', 'published', 'archived')
   - `created_by` UUID REFERENCES profiles(id)
   - `published_at` TIMESTAMPTZ
   - `created_at` TIMESTAMPTZ DEFAULT now()
   - `updated_at` TIMESTAMPTZ DEFAULT now()
   - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

8. **`modules`** (Course modules)
   - `id` UUID PRIMARY KEY
   - `course_id` UUID REFERENCES courses(id) ON DELETE CASCADE
   - `title` TEXT NOT NULL
   - `slug` TEXT NOT NULL
   - `description` TEXT
   - `sequence` INTEGER NOT NULL
   - `content_type` ENUM('video', 'text', 'mixed')
   - `content_url` TEXT
   - `estimated_duration` INTEGER (minutes)
   - `created_at` TIMESTAMPTZ DEFAULT now()
   - `updated_at` TIMESTAMPTZ DEFAULT now()
   - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

9. **`course_prerequisites`** (Course dependencies)
   - `id` UUID PRIMARY KEY
   - `course_id` UUID REFERENCES courses(id) ON DELETE CASCADE
   - `prerequisite_course_id` UUID REFERENCES courses(id) ON DELETE CASCADE
   - `created_at` TIMESTAMPTZ DEFAULT now()

10. **`enrollments`** (User course enrollments)
    - `id` UUID PRIMARY KEY
    - `user_id` UUID REFERENCES profiles(id) ON DELETE CASCADE
    - `course_id` UUID REFERENCES courses(id) ON DELETE CASCADE
    - `enrolled_at` TIMESTAMPTZ DEFAULT now()
    - `completed_at` TIMESTAMPTZ
    - `progress_percentage` INTEGER DEFAULT 0
    - `last_accessed_at` TIMESTAMPTZ
    - `status` ENUM('active', 'completed', 'dropped')
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - `updated_at` TIMESTAMPTZ DEFAULT now()
    - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

---

### ✅ Epic 4: Learning Module Delivery & Navigation

**Story 4.1: Database Schema for Progress Tracking**

11. **`module_progress`** (Student progress through modules)
    - `id` UUID PRIMARY KEY
    - `user_id` UUID REFERENCES profiles(id) ON DELETE CASCADE
    - `module_id` UUID REFERENCES modules(id) ON DELETE CASCADE
    - `course_id` UUID REFERENCES courses(id) ON DELETE CASCADE ← Denormalized
    - `status` ENUM('not_started', 'in_progress', 'completed')
    - `progress_percentage` INTEGER DEFAULT 0
    - `time_spent_seconds` INTEGER DEFAULT 0
    - `last_accessed_at` TIMESTAMPTZ DEFAULT now()
    - `started_at` TIMESTAMPTZ
    - `completed_at` TIMESTAMPTZ
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - `updated_at` TIMESTAMPTZ DEFAULT now()
    - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete
    - UNIQUE CONSTRAINT (user_id, module_id) WHERE deleted_at IS NULL

12. **`learning_sessions`** (Time tracking - ANALYTICS DATA)
    - `id` UUID PRIMARY KEY
    - `user_id` UUID REFERENCES profiles(id) ON DELETE CASCADE
    - `module_id` UUID REFERENCES modules(id) ON DELETE CASCADE
    - `session_start` TIMESTAMPTZ NOT NULL
    - `session_end` TIMESTAMPTZ
    - `duration_seconds` INTEGER DEFAULT 0
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - **NO deleted_at** ← Immutable analytics data

---

### ✅ Epic 5: Assessment System & Grading

**Story 5.1: Database Schema for Assessment & Grading**

13. **`assessments`** (Module assessments)
    - `id` UUID PRIMARY KEY
    - `module_id` UUID REFERENCES modules(id) ON DELETE CASCADE
    - `title` TEXT NOT NULL
    - `description` TEXT
    - `assessment_type` ENUM('mcq', 'short_answer', 'file_upload', 'mixed')
    - `passing_score` INTEGER NOT NULL (0-100)
    - `max_attempts` INTEGER (NULL = unlimited)
    - `time_limit_minutes` INTEGER (NULL = no limit)
    - `status` ENUM('draft', 'published', 'archived')
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - `updated_at` TIMESTAMPTZ DEFAULT now()
    - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

14. **`questions`** (Assessment questions)
    - `id` UUID PRIMARY KEY
    - `assessment_id` UUID REFERENCES assessments(id) ON DELETE CASCADE
    - `sequence` INTEGER NOT NULL
    - `question_type` ENUM('mcq', 'short_answer', 'file_upload')
    - `question_text` TEXT NOT NULL
    - `question_metadata` JSONB (MCQ options, correct answer)
    - `points` INTEGER NOT NULL
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - `updated_at` TIMESTAMPTZ DEFAULT now()
    - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

15. **`student_assessment_attempts`** (Student attempts)
    - `id` UUID PRIMARY KEY
    - `user_id` UUID REFERENCES profiles(id) ON DELETE CASCADE
    - `assessment_id` UUID REFERENCES assessments(id) ON DELETE CASCADE
    - `attempt_number` INTEGER NOT NULL
    - `status` ENUM('in_progress', 'submitted', 'graded')
    - `started_at` TIMESTAMPTZ DEFAULT now()
    - `submitted_at` TIMESTAMPTZ
    - `score` INTEGER (0-100)
    - `passed` BOOLEAN
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete
    - UNIQUE CONSTRAINT (user_id, assessment_id, attempt_number)

16. **`student_answers`** (Individual question answers)
    - `id` UUID PRIMARY KEY
    - `attempt_id` UUID REFERENCES student_assessment_attempts(id) ON DELETE CASCADE
    - `question_id` UUID REFERENCES questions(id) ON DELETE CASCADE
    - `answer_text` TEXT
    - `answer_file_url` TEXT (Supabase Storage path)
    - `answer_metadata` JSONB (MCQ selection)
    - `is_correct` BOOLEAN
    - `points_awarded` INTEGER
    - `feedback` TEXT
    - `graded_by` UUID REFERENCES profiles(id)
    - `graded_at` TIMESTAMPTZ
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - `updated_at` TIMESTAMPTZ DEFAULT now()
    - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

---

### ✅ Epic 6: Dreyfus Progression & Certificate System

**Story 6.1: Dreyfus Progression Database Schema**

17. **`dreyfus_progression`** (User skill progression)
    - `id` UUID PRIMARY KEY
    - `user_id` UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE
    - `current_stage` ENUM('beginner', 'intermediate', 'competent', 'proficient', 'expert')
    - `beginner_courses_completed` INTEGER DEFAULT 0
    - `intermediate_courses_completed` INTEGER DEFAULT 0
    - `competent_courses_completed` INTEGER DEFAULT 0
    - `proficient_courses_completed` INTEGER DEFAULT 0
    - `expert_courses_completed` INTEGER DEFAULT 0
    - `total_assessments_passed` INTEGER DEFAULT 0
    - `total_learning_hours` INTEGER DEFAULT 0
    - `last_progression_date` TIMESTAMPTZ
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - `updated_at` TIMESTAMPTZ DEFAULT now()
    - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

18. **`dreyfus_stage_requirements`** (Reference data)
    - `id` UUID PRIMARY KEY
    - `stage` ENUM('beginner', 'intermediate', 'competent', 'proficient', 'expert')
    - `required_courses` INTEGER NOT NULL
    - `required_assessments` INTEGER NOT NULL
    - `required_hours` INTEGER
    - `next_stage` TEXT
    - `created_at` TIMESTAMPTZ DEFAULT now()

**Seed Data:**
```sql
INSERT INTO dreyfus_stage_requirements (stage, required_courses, required_assessments, next_stage) VALUES
  ('beginner', 0, 0, 'intermediate'),
  ('intermediate', 2, 4, 'competent'),
  ('competent', 3, 6, 'proficient'),
  ('proficient', 4, 8, 'expert'),
  ('expert', 5, 10, NULL);
```

19. **`certificates`** (Course completion certificates)
    - `id` UUID PRIMARY KEY
    - `certificate_number` TEXT UNIQUE NOT NULL (format: AIFA-2025-A3F2B7)
    - `user_id` UUID REFERENCES profiles(id) ON DELETE CASCADE
    - `course_id` UUID REFERENCES courses(id) ON DELETE CASCADE
    - `full_name` TEXT NOT NULL (snapshot at generation)
    - `course_title` TEXT NOT NULL (snapshot at generation)
    - `dreyfus_stage` TEXT NOT NULL (snapshot at generation)
    - `completion_date` DATE NOT NULL
    - `issued_date` TIMESTAMPTZ DEFAULT now()
    - `pdf_url` TEXT (Supabase Storage path)
    - `verification_url` TEXT NOT NULL
    - `is_revoked` BOOLEAN DEFAULT FALSE
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

---

### ✅ Epic 7: Course-Level Q&A & Peer Learning

**Story 7.1: Q&A Database Schema with Moderation**

20. **`qa_questions`** (Student questions)
    - `id` UUID PRIMARY KEY
    - `course_id` UUID REFERENCES courses(id) ON DELETE CASCADE
    - `module_id` UUID REFERENCES modules(id) ON DELETE SET NULL
    - `user_id` UUID REFERENCES profiles(id) ON DELETE CASCADE
    - `title` TEXT NOT NULL (max 200 chars)
    - `body` TEXT NOT NULL
    - `status` ENUM('pending_moderation', 'approved', 'rejected', 'flagged')
    - `moderation_reason` TEXT
    - `upvotes` INTEGER DEFAULT 0
    - `reply_count` INTEGER DEFAULT 0
    - `is_answered` BOOLEAN DEFAULT FALSE
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - `updated_at` TIMESTAMPTZ DEFAULT now()
    - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

21. **`qa_replies`** (Replies to questions)
    - `id` UUID PRIMARY KEY
    - `question_id` UUID REFERENCES qa_questions(id) ON DELETE CASCADE
    - `user_id` UUID REFERENCES profiles(id) ON DELETE CASCADE
    - `body` TEXT NOT NULL
    - `status` ENUM('pending_moderation', 'approved', 'rejected', 'flagged')
    - `moderation_reason` TEXT
    - `upvotes` INTEGER DEFAULT 0
    - `is_helpful` BOOLEAN DEFAULT FALSE
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - `updated_at` TIMESTAMPTZ DEFAULT now()
    - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

22. **`qa_votes`** (Upvote tracking)
    - `id` UUID PRIMARY KEY
    - `user_id` UUID REFERENCES profiles(id) ON DELETE CASCADE
    - `votable_type` ENUM('question', 'reply')
    - `votable_id` UUID NOT NULL
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - UNIQUE CONSTRAINT (user_id, votable_type, votable_id)

23. **`qa_flags`** (Content flagging for moderation)
    - `id` UUID PRIMARY KEY
    - `user_id` UUID REFERENCES profiles(id)
    - `flaggable_type` ENUM('question', 'reply')
    - `flaggable_id` UUID NOT NULL
    - `reason` ENUM('spam', 'inappropriate', 'offensive', 'other')
    - `details` TEXT
    - `status` ENUM('pending', 'reviewed_approved', 'reviewed_removed')
    - `reviewed_by` UUID REFERENCES profiles(id)
    - `reviewed_at` TIMESTAMPTZ
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

24. **`moderation_log`** (Audit log - IMMUTABLE)
    - `id` UUID PRIMARY KEY
    - `moderator_id` UUID REFERENCES profiles(id)
    - `action` ENUM('approved', 'rejected', 'flagged', 'removed', 'restored')
    - `content_type` ENUM('question', 'reply')
    - `content_id` UUID NOT NULL
    - `reason` TEXT
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - **NO deleted_at** ← Immutable audit log (FR102 compliance)

---

### ✅ Epic 8: Teacher Resources & Class Management

**Story 8.1: Lesson Plan Database Schema & Resource Management**

25. **`lesson_plans`** (Teacher resources)
    - `id` UUID PRIMARY KEY
    - `title` TEXT NOT NULL
    - `description` TEXT
    - `subject` TEXT NOT NULL
    - `age_group` TEXT[] (array)
    - `dreyfus_stage` ENUM('beginner', 'intermediate', 'competent', 'proficient', 'expert')
    - `duration_minutes` INTEGER
    - `learning_objectives` JSONB NOT NULL (array)
    - `materials_needed` JSONB
    - `procedure` TEXT NOT NULL (markdown/HTML)
    - `assessment_ideas` TEXT
    - `file_url` TEXT (Supabase Storage path)
    - `created_by` UUID REFERENCES profiles(id)
    - `status` ENUM('draft', 'published', 'archived')
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - `updated_at` TIMESTAMPTZ DEFAULT now()
    - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

26. **`lesson_plan_resources`** (Supplemental files)
    - `id` UUID PRIMARY KEY
    - `lesson_plan_id` UUID REFERENCES lesson_plans(id) ON DELETE CASCADE
    - `title` TEXT NOT NULL
    - `resource_type` ENUM('pdf', 'pptx', 'docx', 'image', 'other')
    - `file_url` TEXT NOT NULL (Supabase Storage path)
    - `file_size_bytes` BIGINT NOT NULL
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

27. **`teacher_classes`** (Teacher-created class groups)
    - `id` UUID PRIMARY KEY
    - `teacher_id` UUID REFERENCES profiles(id) ON DELETE CASCADE
    - `class_name` TEXT NOT NULL
    - `description` TEXT
    - `school_year` TEXT
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - `updated_at` TIMESTAMPTZ DEFAULT now()
    - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

28. **`teacher_class_students`** (Class membership)
    - `id` UUID PRIMARY KEY
    - `class_id` UUID REFERENCES teacher_classes(id) ON DELETE CASCADE
    - `student_id` UUID REFERENCES profiles(id) ON DELETE CASCADE
    - `joined_at` TIMESTAMPTZ DEFAULT now()
    - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete
    - UNIQUE CONSTRAINT (class_id, student_id)

29. **`teacher_shared_courses`** (Course assignments to classes)
    - `id` UUID PRIMARY KEY
    - `class_id` UUID REFERENCES teacher_classes(id) ON DELETE CASCADE
    - `course_id` UUID REFERENCES courses(id) ON DELETE CASCADE
    - `shared_by` UUID REFERENCES profiles(id)
    - `shared_at` TIMESTAMPTZ DEFAULT now()
    - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

---

### ✅ Epic 9: Multi-Role Analytics & Reporting

**Story 9.1: Database Schema for Analytics (Dual-Layer Architecture)**

**Layer 1: Real-Time Analytics**

30. **`real_time_aggregates`** (Trigger-based real-time data)
    - `id` UUID PRIMARY KEY
    - `user_id` UUID REFERENCES profiles(id) ON DELETE CASCADE
    - `course_id` UUID REFERENCES courses(id) ON DELETE CASCADE
    - `module_id` UUID REFERENCES modules(id) ON DELETE SET NULL
    - `seconds_spent` INTEGER DEFAULT 0
    - `modules_completed` INTEGER DEFAULT 0
    - `assessments_passed` INTEGER DEFAULT 0
    - `current_progress_percentage` INTEGER DEFAULT 0
    - `last_module_accessed` UUID
    - `last_activity_at` TIMESTAMPTZ DEFAULT now()
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - `updated_at` TIMESTAMPTZ DEFAULT now()
    - UNIQUE CONSTRAINT (user_id, course_id)
    - **NO deleted_at** ← Operational data cleared via CASCADE

**Layer 2: Materialized Views (5-minute refresh)**

31. **`user_analytics_snapshot`** (MATERIALIZED VIEW)
    - `user_id` UUID PRIMARY KEY
    - `total_courses_enrolled` INTEGER
    - `total_courses_completed` INTEGER
    - `total_modules_completed` INTEGER
    - `total_assessments_taken` INTEGER
    - `total_assessments_passed` INTEGER
    - `average_assessment_score` INTEGER
    - `total_learning_hours` INTEGER
    - `total_certificates_earned` INTEGER
    - `current_dreyfus_stage` TEXT
    - `last_activity_date` TIMESTAMPTZ
    - `snapshot_date` TIMESTAMPTZ DEFAULT now()

32. **`course_analytics_snapshot`** (MATERIALIZED VIEW)
    - `course_id` UUID PRIMARY KEY
    - `total_enrollments` INTEGER
    - `total_completions` INTEGER
    - `completion_rate` NUMERIC
    - `average_time_to_complete_hours` INTEGER
    - `average_assessment_score` INTEGER
    - `total_certificates_issued` INTEGER
    - `snapshot_date` TIMESTAMPTZ DEFAULT now()

33. **`class_analytics_snapshot`** (MATERIALIZED VIEW)
    - `teacher_id` UUID
    - `class_id` UUID
    - `student_count` INTEGER
    - `total_courses_assigned` INTEGER
    - `average_completion_rate` NUMERIC
    - `students_at_risk` INTEGER (< 50% progress or no activity 7+ days)
    - `snapshot_date` TIMESTAMPTZ DEFAULT now()

34. **`platform_analytics_snapshot`** (MATERIALIZED VIEW)
    - `snapshot_date` TIMESTAMPTZ PRIMARY KEY
    - `total_users` INTEGER
    - `total_students` INTEGER
    - `total_teachers` INTEGER
    - `total_parents` INTEGER
    - `total_professionals` INTEGER
    - `monthly_active_users` INTEGER
    - `total_courses` INTEGER
    - `total_enrollments` INTEGER
    - `total_certificates_issued` INTEGER
    - `average_engagement_hours` NUMERIC

**Story 9.8: Notification System**

35. **`notifications`** (User notifications)
    - `id` UUID PRIMARY KEY
    - `user_id` UUID REFERENCES profiles(id) ON DELETE CASCADE
    - `notification_type` ENUM('assessment_result', 'certificate_earned', 'child_activity', 'teacher_message', 'system')
    - `title` TEXT NOT NULL
    - `body` TEXT
    - `link_url` TEXT
    - `read_at` TIMESTAMPTZ
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - `deleted_at` TIMESTAMPTZ DEFAULT NULL ← Soft delete

36. **`notification_preferences`** (User notification settings)
    - `id` UUID PRIMARY KEY
    - `user_id` UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE
    - `email_enabled` BOOLEAN DEFAULT TRUE
    - `push_enabled` BOOLEAN DEFAULT FALSE
    - `assessment_results` BOOLEAN DEFAULT TRUE
    - `certificate_earned` BOOLEAN DEFAULT TRUE
    - `child_activity` BOOLEAN DEFAULT TRUE
    - `teacher_messages` BOOLEAN DEFAULT TRUE
    - `created_at` TIMESTAMPTZ DEFAULT now()
    - `updated_at` TIMESTAMPTZ DEFAULT now()

---

## Validation Against Frontend Designs

### ✅ Epic 2: Multi-Role Authentication (Frontend Aligned)

**Registration Page (`/signup`):**
- ✅ Requires: profiles, roles, profile_roles
- ✅ Role selection UI expects: 4 roles (student, teacher, parent, professional)
- ✅ Age verification modal expects: students table with date_of_birth, age_group
- ✅ Parental consent flow expects: parental_consents table
- ✅ Parent-child linking expects: parent_child_links table

**Login Page (`/login`):**
- ✅ Requires: Supabase Auth integration with profiles

---

### ✅ Epic 3: Course Content Management (Frontend Aligned)

**Course Catalog (`/courses`):**
- ✅ Requires: courses table with title, slug, description, dreyfus_stage, age_group, thumbnail_url, status
- ✅ Search/filter UI expects: indexed slug, dreyfus_stage, status fields
- ✅ Course cards expect: thumbnail_url, short_description, estimated_duration (calculated from modules)

**Course Detail Page (`/courses/[slug]`):**
- ✅ Requires: courses, modules, course_prerequisites, enrollments
- ✅ Module list UI expects: modules.sequence for ordering
- ✅ Enrollment button expects: enrollments table

---

### ✅ Epic 4: Learning Module Delivery (Frontend Aligned)

**Module Viewer (`/courses/[slug]/modules/[module-slug]`):**
- ✅ Requires: modules, module_progress, learning_sessions
- ✅ Progress tracker expects: module_progress.progress_percentage, status
- ✅ "Continue Learning" widget expects: module_progress.last_accessed_at
- ✅ Progress bar expects: calculated course progress from module_progress

---

### ✅ Epic 5: Assessment System (Frontend Aligned)

**MCQ Assessment Interface (`/courses/[slug]/assessments/[assessment-slug]`):**
- ✅ Requires: assessments, questions, student_assessment_attempts, student_answers
- ✅ Timer UI expects: assessments.time_limit_minutes
- ✅ Question navigation expects: questions.sequence
- ✅ Autosave indicator expects: student_answers with updated_at
- ✅ Submit assessment expects: student_assessment_attempts.status, score, passed

**Grading Queue (Teacher):**
- ✅ Requires: student_answers with graded_by, graded_at, feedback
- ✅ File upload expects: student_answers.answer_file_url (Supabase Storage)

---

### ✅ Epic 6: Dreyfus & Certificates (Frontend Aligned)

**Student Dashboard - Dreyfus Progression Widget:**
- ✅ Requires: dreyfus_progression table with current_stage, course counts
- ✅ Progression visualization expects: dreyfus_stage_requirements for next stage

**Certificate Dashboard:**
- ✅ Requires: certificates table with certificate_number, pdf_url, verification_url
- ✅ Download button expects: certificates.pdf_url (Supabase Storage)
- ✅ Public verification expects: certificates.is_revoked, verification_url

---

## Critical Gaps & Issues

### 🔴 CRITICAL: No Supabase Implementation Exists

**Issue:** No supabase folder or migrations directory exists in the project.

**Impact:**
- Cannot implement any frontend functionality
- Cannot test authentication flows
- Cannot create users or courses
- Entire project is blocked

**Required Actions:**
1. Create `supabase/` directory structure
2. Initialize Supabase project (local or cloud)
3. Create migrations for all 36 tables
4. Implement RLS policies for all tables
5. Create database functions and triggers
6. Seed reference data (roles, dreyfus_stage_requirements)

---

### 🟡 MEDIUM: Missing Storage Buckets

**Expected Storage Buckets (from stories):**
- `course-content` (videos, documents)
- `assessment-uploads` (student file submissions)
- `certificates` (generated PDF certificates)
- `lesson-plans` (teacher resources)
- `lesson-resources` (supplemental teaching materials)
- `avatars` (user profile images)

**Required Actions:**
- Create storage buckets in Supabase
- Implement RLS policies for each bucket
- Configure CORS for frontend access

---

### 🟡 MEDIUM: Missing Database Functions

**Required Helper Functions (documented in stories):**

1. **`calculate_attempt_score(p_attempt_id UUID)`** (Story 5.1)
   - Calculates assessment score from student_answers

2. **`get_course_progress(p_user_id UUID, p_course_id UUID)`** (Story 4.1)
   - Calculates course completion percentage

3. **`get_last_accessed_module(p_user_id UUID, p_course_id UUID)`** (Story 4.1)
   - Returns last accessed module for "Continue Learning"

4. **`calculate_dreyfus_stage(p_user_id UUID)`** (Story 6.1)
   - Calculates and returns current Dreyfus stage based on completions

5. **`increment_upvote(p_votable_type TEXT, p_votable_id UUID)`** (Story 7.1)
   - Updates upvote count for Q&A questions/replies

6. **`update_realtime_aggregates()`** (Story 9.1)
   - Trigger function for real-time analytics layer

**Required Actions:**
- Implement all helper functions in SQL
- Test function performance with indexes

---

### 🟡 MEDIUM: Missing Database Triggers

**Required Triggers (documented in stories):**

1. **`update_question_reply_count`** (Story 7.1)
   - Auto-increment reply_count when reply added/deleted

2. **`update_realtime_aggregates`** (Story 9.1)
   - Update real_time_aggregates table on module_progress changes

3. **Soft Delete Prevention Triggers** (Story 1.5)
   - Convert hard deletes to soft deletes (UPDATE deleted_at = now())

**Required Actions:**
- Implement all trigger functions
- Test trigger behavior with edge cases

---

### 🟢 LOW: Missing Indexes

**Performance Indexes (mentioned but not fully documented):**

All foreign key columns should have indexes for join performance:
- `module_progress(user_id, course_id, module_id)`
- `student_assessment_attempts(user_id, assessment_id)`
- `qa_questions(course_id, status)`
- `qa_replies(question_id)`
- `teacher_class_students(class_id, student_id)`

**Required Actions:**
- Add indexes to all foreign key columns
- Add composite indexes for common query patterns
- Test query performance with realistic data volumes

---

### 🟢 LOW: Materialized View Refresh Schedule

**Issue:** Materialized views need pg_cron extension or Edge Function for refresh.

**Required Actions:**
- Enable pg_cron extension in Supabase
- Schedule `REFRESH MATERIALIZED VIEW CONCURRENTLY` every 5 minutes
- OR implement Edge Function scheduler

---

## Alignment Summary

### ✅ **FULLY ALIGNED:**

1. **Epics & Stories:** All 36 tables documented in stories are accounted for
2. **Frontend Designs:** All UI components have corresponding database tables
3. **Architecture Requirements:** Schema follows AR9 (Supabase native), AR34 (soft deletes), AR35 (audit logging)
4. **Compliance Requirements:** COPPA (parental_consents), FERPA (soft deletes), audit logs (moderation_log)

### ❌ **MISSING / NOT IMPLEMENTED:**

1. **Database Schema:** 0% implemented (no supabase folder)
2. **Storage Buckets:** 0% configured
3. **Helper Functions:** 0% implemented
4. **Database Triggers:** 0% implemented
5. **RLS Policies:** 0% implemented
6. **Seed Data:** 0% loaded

---

## Implementation Roadmap

### Phase 1: Foundation (Days 1-2)

1. ✅ Initialize Supabase project (local or cloud)
2. ✅ Create `supabase/migrations/` directory
3. ✅ Create migration: `20250101000000_create_rbac_foundation.sql`
   - profiles, roles, profile_roles
   - Seed roles data
4. ✅ Create migration: `20250101000100_create_auth_tables.sql`
   - students, parental_consents, parent_child_links
5. ✅ Test authentication flow with Supabase Auth

### Phase 2: Core Content (Days 3-4)

6. ✅ Create migration: `20250101000200_create_course_tables.sql`
   - courses, modules, course_prerequisites, enrollments
7. ✅ Create migration: `20250101000300_create_progress_tables.sql`
   - module_progress, learning_sessions
8. ✅ Create migration: `20250101000400_create_assessment_tables.sql`
   - assessments, questions, student_assessment_attempts, student_answers

### Phase 3: Advanced Features (Days 5-6)

9. ✅ Create migration: `20250101000500_create_dreyfus_tables.sql`
   - dreyfus_progression, dreyfus_stage_requirements, certificates
   - Seed dreyfus requirements data
10. ✅ Create migration: `20250101000600_create_qa_tables.sql`
    - qa_questions, qa_replies, qa_votes, qa_flags, moderation_log
11. ✅ Create migration: `20250101000700_create_teacher_tables.sql`
    - lesson_plans, lesson_plan_resources, teacher_classes, teacher_class_students, teacher_shared_courses

### Phase 4: Analytics & Polish (Days 7-8)

12. ✅ Create migration: `20250101000800_create_analytics_tables.sql`
    - real_time_aggregates, materialized views, notifications, notification_preferences
13. ✅ Create migration: `20250101000900_create_functions_and_triggers.sql`
    - All helper functions
    - All triggers
14. ✅ Create migration: `20250101001000_create_rls_policies.sql`
    - RLS policies for all tables

### Phase 5: Storage & Performance (Day 9)

15. ✅ Configure Supabase Storage buckets
16. ✅ Implement storage RLS policies
17. ✅ Add performance indexes
18. ✅ Test materialized view refresh

### Phase 6: Validation (Day 10)

19. ✅ Test all RLS policies with different user roles
20. ✅ Validate soft delete enforcement
21. ✅ Test cascade deletes
22. ✅ Performance test with realistic data volumes
23. ✅ Verify compliance patterns (COPPA, FERPA)

---

## Recommendations

### 1. **Immediate Priority: Create Supabase Schema**

The entire project is blocked without a database. Winston (Architect) recommends:
- Use Supabase CLI for local development
- Create migrations incrementally (don't create all 36 tables in one file)
- Test RLS policies as you create each table group
- Use Supabase Studio to validate schema visually

### 2. **Enforce Soft Delete Pattern from Day 1**

All stories emphasize soft deletes for compliance:
- Add `deleted_at TIMESTAMPTZ DEFAULT NULL` to every user-generated table
- Enforce `WHERE deleted_at IS NULL` in all RLS policies
- Implement soft delete triggers (Story 1.5) to prevent accidental hard deletes

### 3. **Use Materialized Views Sparingly**

Story 9.1 documents dual-layer analytics architecture:
- **Layer 1 (real_time_aggregates):** Trigger-based, ≤20s latency for students
- **Layer 2 (materialized views):** 5-minute refresh for teachers/admins
- This design balances performance with cost (materialized views consume storage)

### 4. **Document RLS Policies Clearly**

Each table requires role-based RLS policies:
- Students: SELECT/INSERT/UPDATE their own data
- Teachers: SELECT their class data + moderate content
- Parents: SELECT linked children data (via masked views)
- Admins: Full access
- Service role: Full access for background jobs

---

## Conclusion

**Current State:** ❌ **0% Database Implementation**

**Next Steps:**
1. Initialize Supabase project
2. Create migrations for all 36 tables following roadmap
3. Implement RLS policies for compliance
4. Configure storage buckets
5. Test with realistic data

**Estimated Effort:** 10 days for complete database implementation

**Blocking Issues:**
- Cannot proceed with frontend implementation without database
- Cannot test authentication flows
- Cannot deploy MVP

Winston (Architect) is ready to assist with migration creation and RLS policy design. Let me know if you'd like me to start generating the SQL migration files.

---

**Report Generated By:** Winston, System Architect
**Date:** December 11, 2025
**Status:** Ready for Implementation
