-- ============================================================================
-- Migration: Add Parent RLS Policies for Assessments (Story 9.3)
-- Created: 2026-03-16
-- Description: Grants parents read access to their linked children's
--              assessment attempts and answers for the progress dashboard.
-- ============================================================================

-- RLS Policies for student_assessment_attempts
CREATE POLICY "Parents can read their children's assessment attempts"
  ON student_assessment_attempts FOR SELECT
  USING (
    is_parent_of(auth.uid(), user_id)
    AND deleted_at IS NULL
  );

-- RLS Policies for student_answers
CREATE POLICY "Parents can read their children's assessment answers"
  ON student_answers FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM student_assessment_attempts
      WHERE student_assessment_attempts.id = student_answers.attempt_id
        AND is_parent_of(auth.uid(), student_assessment_attempts.user_id)
    )
    AND deleted_at IS NULL
  );

-- Helper function to verify parent access (already exists in 20251211000002_create_auth_tables.sql)
-- is_parent_of(p_parent_id, p_child_id)
