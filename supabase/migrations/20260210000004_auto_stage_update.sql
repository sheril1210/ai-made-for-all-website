-- ============================================================================
-- Migration: Automatic Dreyfus Stage Update Trigger
-- fixes: Level progression not updating automatically
-- ============================================================================

-- Function to check and update stage
CREATE OR REPLACE FUNCTION trigger_check_stage_advancement()
RETURNS TRIGGER AS $$
DECLARE
  v_new_stage TEXT;
  v_current_stage TEXT;
BEGIN
  -- Only proceed if progress_percentage changed to 100
  IF NEW.progress_percentage = 100 AND (OLD.progress_percentage IS NULL OR OLD.progress_percentage < 100) THEN
    
    -- Calculate what the stage SHOULD be based on current enrollments and assessments
    -- This relies on the robust logic in calculate_dreyfus_stage
    v_new_stage := calculate_dreyfus_stage(NEW.user_id);

    -- Get current stored stage
    SELECT current_stage INTO v_current_stage
    FROM dreyfus_progression
    WHERE user_id = NEW.user_id;

    -- Update if different
    IF v_new_stage IS DISTINCT FROM v_current_stage THEN
      UPDATE dreyfus_progression
      SET 
        current_stage = v_new_stage,
        last_progression_date = NOW(),
        updated_at = NOW()
      WHERE user_id = NEW.user_id;
    END IF;

    -- Also update the counters in dreyfus_progression for the completed course's stage
    -- We need to fetch the course first to know its stage
    DECLARE
        v_course_stage TEXT;
    BEGIN
        SELECT dreyfus_stage INTO v_course_stage FROM courses WHERE id = NEW.course_id;
        
        IF v_course_stage = 'beginner' THEN
            PERFORM increment_progression_counter(NEW.user_id, 'beginner_courses_completed');
        ELSIF v_course_stage = 'intermediate' THEN
            PERFORM increment_progression_counter(NEW.user_id, 'intermediate_courses_completed');
        ELSIF v_course_stage = 'competent' THEN
            PERFORM increment_progression_counter(NEW.user_id, 'competent_courses_completed');
        ELSIF v_course_stage = 'proficient' THEN
            PERFORM increment_progression_counter(NEW.user_id, 'proficient_courses_completed');
        ELSIF v_course_stage = 'expert' THEN
            PERFORM increment_progression_counter(NEW.user_id, 'expert_courses_completed');
        END IF;
    END;

  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger definition
DROP TRIGGER IF EXISTS on_enrollment_complete_update_stage ON enrollments;
CREATE TRIGGER on_enrollment_complete_update_stage
AFTER UPDATE ON enrollments
FOR EACH ROW
EXECUTE FUNCTION trigger_check_stage_advancement();

-- ONE-TIME FIX: Recalculate stage for all users who might have stuck progression
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN SELECT DISTINCT user_id FROM enrollments WHERE progress_percentage = 100
  LOOP
    PERFORM calculate_dreyfus_stage(r.user_id);
    
    -- We can't easily call the update logic here without duplicating code or relying on the function returning void which it doesn't.
    -- So we just explicitly update:
    UPDATE dreyfus_progression
    SET current_stage = calculate_dreyfus_stage(r.user_id)
    WHERE user_id = r.user_id;
  END LOOP;
END $$;
