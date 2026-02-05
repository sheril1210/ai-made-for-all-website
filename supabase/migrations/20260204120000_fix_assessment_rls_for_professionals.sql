-- ============================================================================
-- Migration: Fix Assessment RLS for Professionals
-- Created: 2026-02-04
-- Description: Updates RLS policies for student_assessment_attempts and student_answers
--              to explicitly include 'professional' role (which implies teacher/admin access).
-- ============================================================================

-- Policy: Teachers can read all attempts
-- Update to include 'professional'
DROP POLICY IF EXISTS "Teachers can read all attempts" ON student_assessment_attempts;

CREATE POLICY "Teachers and Professionals can read all attempts"
  ON student_assessment_attempts FOR SELECT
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

-- Policy: Teachers can read all answers for grading
-- Update to include 'professional'
DROP POLICY IF EXISTS "Teachers can read all answers for grading" ON student_answers;

CREATE POLICY "Teachers and Professionals can read all answers for grading"
  ON student_answers FOR SELECT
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

-- Policy: Teachers can update answers for grading
-- Update to include 'professional'
DROP POLICY IF EXISTS "Teachers can update answers for grading" ON student_answers;

CREATE POLICY "Teachers and Professionals can update answers for grading"
  ON student_answers FOR UPDATE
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
