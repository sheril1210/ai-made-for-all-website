-- ============================================================================
-- Migration: Lower Beginner Requirements
-- Description: Sets Beginner required courses to 1 and assessments to 1.
-- ============================================================================

UPDATE dreyfus_stage_requirements 
SET required_assessments = 1
WHERE stage = 'beginner';

-- Force recalculation for all users
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN SELECT id FROM profiles LOOP
    PERFORM recalculate_dreyfus_progress(r.id);
  END LOOP;
END $$;
