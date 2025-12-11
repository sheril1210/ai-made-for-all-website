# Story 5.1: Database Schema for Assessment & Grading

**Epic:** Epic 5 - Assessment System & Grading

As a **developer**,
I want **database tables for assessments, questions, attempts, and grading with soft delete support**,
So that **I can store assessment data with proper tracking and compliance**.

**Acceptance Criteria:**

**Given** Supabase is connected with existing course/module schema
**When** I create assessment database migrations
**Then** The following assessment structure exists:

**Table 1: `assessments`**
- `id` (UUID, primary key, default gen_random_uuid())
- `module_id` (UUID, foreign key → `modules(id)` ON DELETE CASCADE)
- `title` (text, not null)
- `description` (text, nullable)
- `assessment_type` (enum: 'mcq', 'short_answer', 'file_upload', 'mixed')
- `passing_score` (integer, not null) - percentage (0-100)
- `max_attempts` (integer, nullable) - NULL = unlimited
- `time_limit_minutes` (integer, nullable) - NULL = no time limit
- `status` (enum: 'draft', 'published', 'archived')
- `created_at` (timestamp with time zone, default now())
- `updated_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete**

**Table 2: `questions`**
- `id` (UUID, primary key, default gen_random_uuid())
- `assessment_id` (UUID, foreign key → `assessments(id)` ON DELETE CASCADE)
- `sequence` (integer, not null) - display order
- `question_type` (enum: 'mcq', 'short_answer', 'file_upload')
- `question_text` (text, not null)
- `question_metadata` (JSONB, nullable) - stores MCQ options, correct answer for auto-grading
- `points` (integer, not null) - weight for this question
- `created_at` (timestamp with time zone, default now())
- `updated_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete**

**Table 3: `student_assessment_attempts`**
- `id` (UUID, primary key, default gen_random_uuid())
- `user_id` (UUID, foreign key → `profiles(id)` ON DELETE CASCADE)
- `assessment_id` (UUID, foreign key → `assessments(id)` ON DELETE CASCADE)
- `attempt_number` (integer, not null) - 1st attempt, 2nd attempt, etc.
- `status` (enum: 'in_progress', 'submitted', 'graded')
- `started_at` (timestamp with time zone, default now())
- `submitted_at` (timestamp with time zone, nullable)
- `score` (integer, nullable) - percentage (0-100)
- `passed` (boolean, nullable) - TRUE if score >= passing_score
- `created_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete**
- Unique constraint on (`user_id`, `assessment_id`, `attempt_number`)

**Table 4: `student_answers`**
- `id` (UUID, primary key, default gen_random_uuid())
- `attempt_id` (UUID, foreign key → `student_assessment_attempts(id)` ON DELETE CASCADE)
- `question_id` (UUID, foreign key → `questions(id)` ON DELETE CASCADE)
- `answer_text` (text, nullable) - for text answers
- `answer_file_url` (text, nullable) - for file uploads (Supabase Storage path)
- `answer_metadata` (JSONB, nullable) - for MCQ selected option
- `is_correct` (boolean, nullable) - auto-graded for MCQ, manually set for others
- `points_awarded` (integer, nullable) - graded points
- `feedback` (text, nullable) - teacher feedback
- `graded_by` (UUID, nullable, foreign key → `profiles(id)`) - teacher who graded
- `graded_at` (timestamp with time zone, nullable)
- `created_at` (timestamp with time zone, default now())
- `updated_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete**

**And** RLS policies are enabled on all assessment tables

**And** Basic RLS policies exist:
- Students can SELECT their own attempts and answers
- Students can INSERT their own attempts and answers
- Students can UPDATE their own in_progress attempts
- Teachers can SELECT all attempts/answers for their courses
- Teachers can UPDATE student_answers (grading)
- Service role has full access

**And** Migration includes soft delete documentation comment

**And** Helper function exists:
```sql
CREATE OR REPLACE FUNCTION calculate_attempt_score(p_attempt_id UUID)
RETURNS INTEGER AS $$
  SELECT COALESCE(
    ROUND((SUM(sa.points_awarded)::DECIMAL / SUM(q.points)::DECIMAL) * 100), 0
  )::INTEGER
  FROM student_answers sa
  JOIN questions q ON q.id = sa.question_id
  WHERE sa.attempt_id = p_attempt_id AND sa.deleted_at IS NULL AND q.deleted_at IS NULL;
$$ LANGUAGE SQL SECURITY DEFINER;
```

---
