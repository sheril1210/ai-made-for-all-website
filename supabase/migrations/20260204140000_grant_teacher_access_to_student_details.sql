-- ============================================================================
-- Migration: Grant Teacher Access to Student Details
-- Created: 2026-02-04
-- Description: Grants 'teacher' and 'professional' roles read access to:
--              - students (to see age_group)
--              - dreyfus_progression (to see current_stage)
-- ============================================================================

-- 1. STUDENTS
-- Teachers need to see age group.
DROP POLICY IF EXISTS "Teachers and Professionals can read all students" ON students;

CREATE POLICY "Teachers and Professionals can read all students"
  ON students FOR SELECT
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

-- 2. DREYFUS PROGRESSION
-- Teachers need to see Dreyfus stage.
-- Note: Check if RLS is enabled on dreyfus_progression. If not, this is harmless but good practice if it becomes enabled.
ALTER TABLE dreyfus_progression ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Teachers and Professionals can read all dreyfus stats" ON dreyfus_progression;

CREATE POLICY "Teachers and Professionals can read all dreyfus stats"
  ON dreyfus_progression FOR SELECT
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

-- Ensure users can read their own dreyfus progression (if not already existing)
DROP POLICY IF EXISTS "Users can read own dreyfus stats" ON dreyfus_progression;

CREATE POLICY "Users can read own dreyfus stats"
  ON dreyfus_progression FOR SELECT
  USING (
    user_id = auth.uid() 
    AND deleted_at IS NULL
  );
