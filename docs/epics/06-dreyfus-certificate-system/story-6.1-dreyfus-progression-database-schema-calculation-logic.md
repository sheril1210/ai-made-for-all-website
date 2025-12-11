# Story 6.1: Dreyfus Progression Database Schema & Calculation Logic

**Epic:** Epic 6 - Dreyfus Progression & Certificate System

As a **developer**,
I want **database tables for Dreyfus progression tracking and certificate records**,
So that **I can store skill advancement data and certificate metadata for verification**.

**Acceptance Criteria:**

**Given** Supabase is connected with existing course/enrollment schema
**When** I create Dreyfus progression and certificate migrations
**Then** The following structure exists:

**Table 1: `dreyfus_progression`**
- `id` (UUID, primary key, default gen_random_uuid())
- `user_id` (UUID, foreign key → `profiles(id)` ON DELETE CASCADE)
- `current_stage` (enum: 'beginner', 'intermediate', 'competent', 'proficient', 'expert')
- `beginner_courses_completed` (integer, default 0)
- `intermediate_courses_completed` (integer, default 0)
- `competent_courses_completed` (integer, default 0)
- `proficient_courses_completed` (integer, default 0)
- `expert_courses_completed` (integer, default 0)
- `total_assessments_passed` (integer, default 0)
- `total_learning_hours` (integer, default 0) - sum of time spent across all courses
- `last_progression_date` (timestamp with time zone, nullable) - date of last stage advancement
- `created_at` (timestamp with time zone, default now())
- `updated_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete**
- Unique constraint on `user_id` (one progression record per user)

**Table 2: `dreyfus_stage_requirements`** (reference data)
- `id` (UUID, primary key, default gen_random_uuid())
- `stage` (enum: 'beginner', 'intermediate', 'competent', 'proficient', 'expert')
- `required_courses` (integer, not null) - minimum courses at this stage to advance
- `required_assessments` (integer, not null) - minimum assessments passed at this stage
- `required_hours` (integer, nullable) - optional minimum learning hours
- `next_stage` (text, nullable) - next stage name (NULL for expert)
- `created_at` (timestamp with time zone, default now())

**Table 3: `certificates`**
- `id` (UUID, primary key, default gen_random_uuid())
- `certificate_number` (text, unique, not null) - format: "AIFA-{year}-{uuid-short}" (e.g., "AIFA-2025-A3F2B7")
- `user_id` (UUID, foreign key → `profiles(id)` ON DELETE CASCADE)
- `course_id` (UUID, foreign key → `courses(id)` ON DELETE CASCADE)
- `full_name` (text, not null) - student name at time of certificate generation
- `course_title` (text, not null) - course title at time of certificate generation
- `dreyfus_stage` (text, not null) - stage at time of completion (stored for historical accuracy)
- `completion_date` (date, not null)
- `issued_date` (timestamp with time zone, default now())
- `pdf_url` (text, nullable) - Supabase Storage path to generated PDF
- `verification_url` (text, not null) - public URL for certificate verification
- `is_revoked` (boolean, default FALSE) - for rare cases of certificate revocation
- `created_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete** (but see note)

**Note on Certificate Soft Delete:**
- Certificates use soft delete for consistency
- However, `is_revoked` handles explicit revocation cases (academic misconduct)
- Verification API checks BOTH `deleted_at IS NULL` AND `is_revoked = FALSE`
- Revoked certificates remain queryable for audit but show "REVOKED" status

**And** Migration seeds default stage requirements:
```sql
INSERT INTO dreyfus_stage_requirements (stage, required_courses, required_assessments, next_stage) VALUES
  ('beginner', 0, 0, 'intermediate'),        -- No requirements to be beginner (starting point)
  ('intermediate', 2, 4, 'competent'),       -- Complete 2 beginner courses + 4 assessments
  ('competent', 3, 6, 'proficient'),         -- Complete 3 intermediate courses + 6 assessments
  ('proficient', 4, 8, 'expert'),            -- Complete 4 competent courses + 8 assessments
  ('expert', 5, 10, NULL);                   -- Complete 5 proficient courses + 10 assessments
```

**Note on MVP Scope:**
- MVP only supports Beginner → Intermediate progression
- Higher stages (Competent, Proficient, Expert) are seeded but not enforced in MVP
- Database schema is future-proof for post-MVP expansion

**And** Helper function for Dreyfus progression calculation:
```sql
CREATE OR REPLACE FUNCTION calculate_dreyfus_stage(p_user_id UUID)
RETURNS TEXT AS $$
DECLARE
  v_beginner_count INTEGER;
  v_intermediate_count INTEGER;
  v_assessments_passed INTEGER;
  v_current_stage TEXT := 'beginner';
BEGIN
  -- Count completed courses by stage
  SELECT
    COUNT(CASE WHEN c.dreyfus_stage = 'beginner' THEN 1 END),
    COUNT(CASE WHEN c.dreyfus_stage = 'intermediate' THEN 1 END)
  INTO v_beginner_count, v_intermediate_count
  FROM enrollments e
  JOIN courses c ON c.id = e.course_id
  WHERE e.user_id = p_user_id
    AND e.progress_percentage = 100
    AND e.deleted_at IS NULL
    AND c.deleted_at IS NULL;

  -- Count passed assessments
  SELECT COUNT(*)
  INTO v_assessments_passed
  FROM student_assessment_attempts
  WHERE user_id = p_user_id
    AND passed = TRUE
    AND deleted_at IS NULL;

  -- Determine stage based on requirements
  IF v_beginner_count >= 2 AND v_assessments_passed >= 4 THEN
    v_current_stage := 'intermediate';
  END IF;

  -- MVP stops at intermediate; future iterations check competent/proficient/expert

  RETURN v_current_stage;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

**And** RLS policies:
- Students can SELECT their own `dreyfus_progression` record
- Students can SELECT all `dreyfus_stage_requirements` (reference data)
- Students can SELECT their own `certificates`
- Service role has full access for background jobs (certificate generation, progression updates)

---
