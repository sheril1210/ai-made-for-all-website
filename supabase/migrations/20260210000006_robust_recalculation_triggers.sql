-- ============================================================================
-- Migration: Robust Recalculation Triggers for Dreyfus Progression
-- Description: Replaces brittle increment logic with robust recalculation based on
--              actual data in enrollments and student_assessment_attempts.
-- ============================================================================

-- 1. Create the Recalculation Function
CREATE OR REPLACE FUNCTION recalculate_dreyfus_progress(p_user_id UUID)
RETURNS VOID AS $$
DECLARE
  v_beginner_completed INTEGER;
  v_intermediate_completed INTEGER;
  v_competent_completed INTEGER;
  v_proficient_completed INTEGER;
  v_expert_completed INTEGER;
  v_total_assessments INTEGER;
BEGIN
  -- A. Calculate Course Counts per Stage
  -- We count distinct course_ids where enrollment is completed
  -- and join with courses to get the stage.
  
  -- Beginner
  SELECT COUNT(DISTINCT e.course_id) INTO v_beginner_completed
  FROM enrollments e
  JOIN courses c ON e.course_id = c.id
  WHERE e.user_id = p_user_id
    AND e.status = 'completed'
    AND e.progress_percentage = 100
    AND e.deleted_at IS NULL
    AND c.dreyfus_stage = 'beginner';

  -- Intermediate
  SELECT COUNT(DISTINCT e.course_id) INTO v_intermediate_completed
  FROM enrollments e
  JOIN courses c ON e.course_id = c.id
  WHERE e.user_id = p_user_id
    AND e.status = 'completed'
    AND e.progress_percentage = 100
    AND e.deleted_at IS NULL
    AND c.dreyfus_stage = 'intermediate';

  -- Competent
  SELECT COUNT(DISTINCT e.course_id) INTO v_competent_completed
  FROM enrollments e
  JOIN courses c ON e.course_id = c.id
  WHERE e.user_id = p_user_id
    AND e.status = 'completed'
    AND e.progress_percentage = 100
    AND e.deleted_at IS NULL
    AND c.dreyfus_stage = 'competent';

  -- Proficient
  SELECT COUNT(DISTINCT e.course_id) INTO v_proficient_completed
  FROM enrollments e
  JOIN courses c ON e.course_id = c.id
  WHERE e.user_id = p_user_id
    AND e.status = 'completed'
    AND e.progress_percentage = 100
    AND e.deleted_at IS NULL
    AND c.dreyfus_stage = 'proficient';

  -- Expert
  SELECT COUNT(DISTINCT e.course_id) INTO v_expert_completed
  FROM enrollments e
  JOIN courses c ON e.course_id = c.id
  WHERE e.user_id = p_user_id
    AND e.status = 'completed'
    AND e.progress_percentage = 100
    AND e.deleted_at IS NULL
    AND c.dreyfus_stage = 'expert';

  -- B. Calculate Total Assessments Passed
  SELECT COUNT(DISTINCT assessment_id) INTO v_total_assessments
  FROM student_assessment_attempts
  WHERE user_id = p_user_id
    AND passed = TRUE
    AND deleted_at IS NULL;

  -- C. Update Dreyfus Progression Record
  -- Create if not exists
  INSERT INTO dreyfus_progression (
    user_id, 
    current_stage,
    beginner_courses_completed,
    intermediate_courses_completed,
    competent_courses_completed,
    proficient_courses_completed,
    expert_courses_completed,
    total_assessments_passed,
    updated_at
  ) VALUES (
    p_user_id, 
    'beginner'::dreyfus_stage_enum, 
    v_beginner_completed,
    v_intermediate_completed,
    v_competent_completed,
    v_proficient_completed,
    v_expert_completed,
    v_total_assessments,
    NOW()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    beginner_courses_completed = EXCLUDED.beginner_courses_completed,
    intermediate_courses_completed = EXCLUDED.intermediate_courses_completed,
    competent_courses_completed = EXCLUDED.competent_courses_completed,
    proficient_courses_completed = EXCLUDED.proficient_courses_completed,
    expert_courses_completed = EXCLUDED.expert_courses_completed,
    total_assessments_passed = EXCLUDED.total_assessments_passed,
    updated_at = NOW();

  -- D. Recalculate Stage (calls existing function)
  PERFORM calculate_dreyfus_stage(p_user_id);
  
  -- The calculate_dreyfus_stage function (from previous migration) updates the current_stage itself,
  -- so we don't need to do it here, but we should make sure it was called.
  -- (Verified in 20260210000005_fix_stuck_progression.sql that it exists and updates).
  
  -- Explicitly update stage here just to be safe and atomic, using the result of the function
  UPDATE dreyfus_progression
  SET current_stage = calculate_dreyfus_stage(p_user_id)::dreyfus_stage_enum
  WHERE user_id = p_user_id;

END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 2. Create Trigger Function for Enrollments
CREATE OR REPLACE FUNCTION trigger_recalc_dreyfus_on_enrollment()
RETURNS TRIGGER AS $$
BEGIN
  -- Only care about status change to completed or un-completed
  IF (TG_OP = 'UPDATE' AND (NEW.status IS DISTINCT FROM OLD.status OR NEW.progress_percentage IS DISTINCT FROM OLD.progress_percentage)) OR
     (TG_OP = 'INSERT') OR
     (TG_OP = 'DELETE') THEN
     
     IF TG_OP = 'DELETE' THEN
       PERFORM recalculate_dreyfus_progress(OLD.user_id);
     ELSE
       PERFORM recalculate_dreyfus_progress(NEW.user_id);
     END IF;
  END IF;
  RETURN NULL; -- After trigger, return value ignored
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Create Trigger Function for Assessments
CREATE OR REPLACE FUNCTION trigger_recalc_dreyfus_on_assessment()
RETURNS TRIGGER AS $$
BEGIN
  -- Only care if passed status changes
  IF (TG_OP = 'UPDATE' AND NEW.passed IS DISTINCT FROM OLD.passed) OR
     (TG_OP = 'INSERT' AND NEW.passed = TRUE) OR
     (TG_OP = 'DELETE' AND OLD.passed = TRUE) THEN
     
     IF TG_OP = 'DELETE' THEN
       PERFORM recalculate_dreyfus_progress(OLD.user_id);
     ELSE
       PERFORM recalculate_dreyfus_progress(NEW.user_id);
     END IF;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 4. Bind Triggers

-- Drop old conflicting trigger from 20260210000004_auto_stage_update.sql
DROP TRIGGER IF EXISTS on_enrollment_complete_update_stage ON enrollments;

DROP TRIGGER IF EXISTS on_enrollment_change_dreyfus ON enrollments;
CREATE TRIGGER on_enrollment_change_dreyfus
AFTER INSERT OR UPDATE OR DELETE ON enrollments
FOR EACH ROW
EXECUTE FUNCTION trigger_recalc_dreyfus_on_enrollment();

DROP TRIGGER IF EXISTS on_assessment_change_dreyfus ON student_assessment_attempts;
CREATE TRIGGER on_assessment_change_dreyfus
AFTER INSERT OR UPDATE OR DELETE ON student_assessment_attempts
FOR EACH ROW
EXECUTE FUNCTION trigger_recalc_dreyfus_on_assessment();


-- 5. Backfill / Fix Existing Data
DO $$
DECLARE
  r RECORD;
BEGIN
  -- Find all users who have either an enrollment or an assessment attempt
  FOR r IN 
    SELECT DISTINCT user_id FROM enrollments
    UNION
    SELECT DISTINCT user_id FROM student_assessment_attempts
  LOOP
    PERFORM recalculate_dreyfus_progress(r.user_id);
  END LOOP;
END $$;
