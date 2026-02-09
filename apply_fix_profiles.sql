-- ============================================================================
-- FIX: Grant Teacher Access to Profiles and Content
-- Run this in your Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. PROFILES (Critical for Student Name/Email)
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
