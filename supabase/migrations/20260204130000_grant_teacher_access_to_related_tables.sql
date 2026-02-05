-- ============================================================================
-- Migration: Grant Teacher Access to Related Tables
-- Created: 2026-02-04
-- Description: Grants 'teacher' and 'professional' roles read access to:
--              - profiles (to see student names)
--              - courses/modules (to see context)
--              - assessments/questions (to see content even if not published/admin)
-- ============================================================================

-- 1. PROFILES
-- Teachers need to see student names in the grading queue.
DROP POLICY IF EXISTS "Teachers and Professionals can read all profiles" ON profiles;

CREATE POLICY "Teachers and Professionals can read all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin', 'professional')
        AND pr.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

-- 2. COURSES
-- Teachers need to see course titles.
DROP POLICY IF EXISTS "Teachers and Professionals can read all courses" ON courses;

CREATE POLICY "Teachers and Professionals can read all courses"
  ON courses FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin', 'professional')
        AND pr.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

-- 3. MODULES
-- Teachers need to see module context.
DROP POLICY IF EXISTS "Teachers and Professionals can read all modules" ON modules;

CREATE POLICY "Teachers and Professionals can read all modules"
  ON modules FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin', 'professional')
        AND pr.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

-- 4. ASSESSMENTS
-- Teachers need to see assessment titles and details.
DROP POLICY IF EXISTS "Teachers and Professionals can read all assessments" ON assessments;

CREATE POLICY "Teachers and Professionals can read all assessments"
  ON assessments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin', 'professional')
        AND pr.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

-- 5. QUESTIONS
-- Teachers need to see questions to grade them.
DROP POLICY IF EXISTS "Teachers and Professionals can read all questions" ON questions;

CREATE POLICY "Teachers and Professionals can read all questions"
  ON questions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin', 'professional')
        AND pr.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );
