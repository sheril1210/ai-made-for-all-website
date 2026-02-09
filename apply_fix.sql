-- ============================================================================
-- FIX: Grant Teacher Access to Assessment Attempts and Answers
-- Run this in your Supabase Dashboard -> SQL Editor to fix missing student data
-- ============================================================================

-- 1. Grant access to assessment attempts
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

-- 2. Grant access to student answers (for detailed analysis)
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
