-- ============================================================================
-- Migration: Grant Teacher Access to Assessment Attempts and Answers
-- Created: 2026-02-07
-- Description: Grants 'teacher', 'admin', and 'professional' roles read access to:
--              - student_assessment_attempts
--              - student_answers
--              This enables the Teacher Analytics Dashboard to fetch student data.
-- ============================================================================

-- 1. STUDENT ASSESSMENT ATTEMPTS
DROP POLICY IF EXISTS "Teachers and Professionals can read all attempts" ON student_assessment_attempts;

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

-- 2. STUDENT ANSWERS
DROP POLICY IF EXISTS "Teachers and Professionals can read all answers" ON student_answers;

CREATE POLICY "Teachers and Professionals can read all answers"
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
