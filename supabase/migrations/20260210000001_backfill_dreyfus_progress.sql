-- ============================================================================
-- Migration: Backfill Dreyfus Progression Data
-- Purpose: Recalculate and update progression counts and stages for all users
-- based on existing enrollments and assessment attempts.
-- ============================================================================

DO $$
DECLARE
  v_user_record RECORD;
  v_beginner_count INTEGER;
  v_intermediate_count INTEGER;
  v_competent_count INTEGER;
  v_proficient_count INTEGER;
  v_expert_count INTEGER;
  v_assessments_passed INTEGER;
  v_new_stage TEXT;
BEGIN
  -- Loop through all users who have a dreyfus_progression record (or create one if missing)
  -- First, ensure all profiles have a progression record
  INSERT INTO dreyfus_progression (user_id, current_stage)
  SELECT id, 'beginner'
  FROM profiles
  WHERE id NOT IN (SELECT user_id FROM dreyfus_progression)
  ON CONFLICT (user_id) DO NOTHING;

  -- Now iterate and update
  FOR v_user_record IN SELECT user_id FROM dreyfus_progression LOOP
    
    RAISE NOTICE 'Processing User: %', v_user_record.user_id;

    -- 1. Count completed courses per stage
    -- Beginner
    SELECT COUNT(DISTINCT c.title) INTO v_beginner_count
    FROM enrollments e
    JOIN courses c ON c.id = e.course_id
    WHERE e.user_id = v_user_record.user_id
        AND (e.progress_percentage = 100 OR e.status = 'completed' OR e.completed_at IS NOT NULL)
        AND c.dreyfus_stage = 'beginner';

    RAISE NOTICE 'Beginner Count: %', v_beginner_count;

    -- Debug: List courses found for beginner
    FOR v_new_stage IN SELECT DISTINCT c.title 
                       FROM enrollments e 
                       JOIN courses c ON c.id = e.course_id 
                       WHERE e.user_id = v_user_record.user_id 
                       AND (e.progress_percentage = 100 OR e.status = 'completed' OR e.completed_at IS NOT NULL) 
                       AND c.dreyfus_stage = 'beginner'
    LOOP
        RAISE NOTICE 'Found Beginner Course: %', v_new_stage;
    END LOOP;

    -- Intermediate
    SELECT COUNT(DISTINCT c.title) INTO v_intermediate_count
    FROM enrollments e
    JOIN courses c ON c.id = e.course_id
    WHERE e.user_id = v_user_record.user_id
        AND (e.progress_percentage = 100 OR e.status = 'completed' OR e.completed_at IS NOT NULL)
        AND c.dreyfus_stage = 'intermediate';

    -- Competent
    SELECT COUNT(DISTINCT c.title) INTO v_competent_count
    FROM enrollments e
    JOIN courses c ON c.id = e.course_id
    WHERE e.user_id = v_user_record.user_id
        AND (e.progress_percentage = 100 OR e.status = 'completed' OR e.completed_at IS NOT NULL)
        AND c.dreyfus_stage = 'competent';

    -- Proficient
    SELECT COUNT(DISTINCT c.title) INTO v_proficient_count
    FROM enrollments e
    JOIN courses c ON c.id = e.course_id
    WHERE e.user_id = v_user_record.user_id
        AND (e.progress_percentage = 100 OR e.status = 'completed' OR e.completed_at IS NOT NULL)
        AND c.dreyfus_stage = 'proficient';

    -- Expert
    SELECT COUNT(DISTINCT c.title) INTO v_expert_count
    FROM enrollments e
    JOIN courses c ON c.id = e.course_id
    WHERE e.user_id = v_user_record.user_id
        AND (e.progress_percentage = 100 OR e.status = 'completed' OR e.completed_at IS NOT NULL)
        AND c.dreyfus_stage = 'expert';

    -- 2. Count passed assessments
    SELECT COUNT(*) INTO v_assessments_passed
    FROM student_assessment_attempts
    WHERE user_id = v_user_record.user_id
        AND passed = TRUE
        AND deleted_at IS NULL;

    -- 3. Update the counters
    UPDATE dreyfus_progression
    SET 
        beginner_courses_completed = v_beginner_count,
        intermediate_courses_completed = v_intermediate_count,
        competent_courses_completed = v_competent_count,
        proficient_courses_completed = v_proficient_count,
        expert_courses_completed = v_expert_count,
        total_assessments_passed = v_assessments_passed,
        updated_at = NOW()
    WHERE user_id = v_user_record.user_id;

    -- 4. Recalculate Stage using the function
    -- We can call the DB function we trust, or implement logic here.
    -- Better to rely on the centralized logic if available.
    -- But since we are inside a DO block, we can just call it.
    -- Logic: If the calculate_dreyfus_stage function is defined and working.
    
    -- Let's manually invoke the logic just to be safe and explicit in this backfill.
    v_new_stage := 'beginner';
    
    -- MVP Logic from migration 20260209120000_update_dreyfus_logic.sql
    IF v_beginner_count >= 2 AND v_assessments_passed >= 4 THEN
        v_new_stage := 'intermediate';
    END IF;
    
    -- Future stages logic (placeholder based on requirements)
    -- Intermediate -> Competent (2 Int courses + 4 assessments total? Or incremental?)
    -- Assuming cumulative requirements from dreyfus_stage_requirements table
    -- ('intermediate', 2, 4, 'competent') -> Need 2 Intermediate courses?
    -- Actually, requirements table says:
    -- beginner: 0, 0 -> intermediate
    -- intermediate: 2, 4 -> competent (Means to leave intermediate, you need 2 courses + 4 assessments?)
    -- Or does it mean "To be intermediate, you need..."?
    -- The service logic `getProgressionMetrics` uses `nextStageRequirements`.
    -- `nextStageRequirements.required_courses` is what you need to COMPLETE to move UP.
    
    -- Let's stick to the `calculate_dreyfus_stage` function logic from 2026020912:
    -- It only checks Beginner -> Intermediate.
    
    -- Update stage
    UPDATE dreyfus_progression
    SET current_stage = v_new_stage::dreyfus_stage_enum
    WHERE user_id = v_user_record.user_id;

  END LOOP;
END $$;
