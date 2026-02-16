-- ============================================================================
-- Migration: Fix Missing Dreyfus Requirements
-- Description: Populates dreyfus_stage_requirements which was found to be empty.
--              Forces recalculation of user progress.
-- ============================================================================

-- 1. Insert/Update Requirements
INSERT INTO dreyfus_stage_requirements (stage, required_courses, required_assessments, next_stage)
VALUES 
  ('beginner', 1, 2, 'intermediate'),
  ('intermediate', 2, 4, 'competent'),
  ('competent', 2, 6, 'proficient'),
  ('proficient', 3, 8, 'expert'),
  ('expert', 4, 10, NULL)
ON CONFLICT (stage) DO UPDATE SET
  required_courses = EXCLUDED.required_courses,
  required_assessments = EXCLUDED.required_assessments,
  next_stage = EXCLUDED.next_stage;

-- 2. Force Recalculation
DO $$
DECLARE
  r RECORD;
BEGIN
  -- Iterate all users and recalculate their progress
  FOR r IN SELECT id FROM profiles LOOP
    PERFORM recalculate_dreyfus_progress(r.id);
  END LOOP;
END $$;
