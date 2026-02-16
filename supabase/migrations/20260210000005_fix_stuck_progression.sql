-- ============================================================================
-- Migration: Fix Stuck Progression (Sync Stage with Counters)
-- Description: Updates stage calculation to rely on the persistent counters
--              in dreyfus_progression to ensure consistency with UI.
-- ============================================================================

-- Redefine calculate_dreyfus_stage to use dreyfus_progression counters
CREATE OR REPLACE FUNCTION calculate_dreyfus_stage(p_user_id UUID)
RETURNS TEXT AS $$
DECLARE
  v_progression dreyfus_progression%ROWTYPE;
  v_current_stage TEXT := 'beginner';
BEGIN
  -- Get current progression stats
  SELECT * INTO v_progression
  FROM dreyfus_progression
  WHERE user_id = p_user_id;

  -- If no progression record exists, default to beginner
  IF v_progression IS NULL THEN
    RETURN 'beginner';
  END IF;

  -- Check requirements for Intermediate
  -- Requirements: 2 Beginner Courses, 4 Assessments
  IF (v_progression.beginner_courses_completed >= 2 OR v_progression.current_stage IN ('intermediate', 'competent', 'proficient', 'expert')) 
     AND v_progression.total_assessments_passed >= 4 THEN
    v_current_stage := 'intermediate';
  END IF;

  -- Check requirements for Competent (Example: 2 Intermediate Courses, 6 Assessments Total)
  -- Note: Adjust these numbers based on actual dreyfus_stage_requirements table if dynamic check is preferred,
  -- but for this fix we want explicit logic to unblock the user.
  -- metrics provided:
  -- beginner: 0 courses (all), 0 assessments
  -- intermediate: 2 courses, 4 assessments
  -- competent: 3 courses, 6 assessments
  -- proficient: 4 courses, 8 assessments
  -- expert: 5 courses, 10 assessments
  
  -- Logic for Competent
  IF v_current_stage = 'intermediate' AND 
     v_progression.intermediate_courses_completed >= 2 AND 
     v_progression.total_assessments_passed >= 6 THEN
     v_current_stage := 'competent';
  END IF;

  -- Logic for Proficient
  IF v_current_stage = 'competent' AND 
     v_progression.competent_courses_completed >= 3 AND 
     v_progression.total_assessments_passed >= 8 THEN
     v_current_stage := 'proficient';
  END IF;
  
   -- Logic for Expert
  IF v_current_stage = 'proficient' AND 
     v_progression.proficient_courses_completed >= 4 AND 
     v_progression.total_assessments_passed >= 10 THEN
     v_current_stage := 'expert';
  END IF;

  RETURN v_current_stage;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Force update for all users to ensure consistency
DO $$
DECLARE
  r RECORD;
  v_new_stage TEXT;
BEGIN
  FOR r IN SELECT * FROM dreyfus_progression
  LOOP
    v_new_stage := calculate_dreyfus_stage(r.user_id);
    
    IF v_new_stage IS DISTINCT FROM r.current_stage THEN
      UPDATE dreyfus_progression
      SET 
        current_stage = v_new_stage,
        last_progression_date = NOW(),
        updated_at = NOW()
      WHERE user_id = r.user_id;
    END IF;
  END LOOP;
END $$;
