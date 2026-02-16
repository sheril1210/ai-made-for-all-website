-- ============================================================================
-- Migration: Fix Competent Stage Requirements
-- Description: 
-- 1. Updates dreyfus_stage_requirements for 'competent' to 2 courses, 6 assessments.
-- 2. Triggers recalculation for all users.
-- ============================================================================

-- 1. Update Competent Stage Requirements
INSERT INTO dreyfus_stage_requirements (stage, required_courses, required_assessments, next_stage)
VALUES 
  ('competent', 2, 6, 'proficient')
ON CONFLICT (stage) DO UPDATE SET
  required_courses = EXCLUDED.required_courses,
  required_assessments = EXCLUDED.required_assessments,
  next_stage = EXCLUDED.next_stage;

-- 2. Force Recalculation (using existing function)
DO $$
DECLARE
  r RECORD;
BEGIN
  -- Identify and recalculate for all relevant users
  FOR r IN 
    SELECT id FROM profiles
  LOOP
    PERFORM recalculate_dreyfus_progress(r.id);
  END LOOP;
END $$;
