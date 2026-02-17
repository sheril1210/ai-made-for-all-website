-- ============================================================================
-- Migration: Fix Assessment Progression Logic (Per-Stage Tracking)
-- Story: 6.2 - Dreyfus Progression Tracker & Dashboard Visualization
-- Description:
-- 1. Adds per-stage assessment counters to dreyfus_progression table.
-- 2. Updates dreyfus_stage_requirements ref data to use delta values.
-- 3. Updates recalculate_dreyfus_progress function to count assessments by stage.
-- 4. Updates calculate_dreyfus_stage function to check per-stage requirements.
-- ============================================================================

-- 1. Add Per-Stage Assessment Columns
ALTER TABLE dreyfus_progression
ADD COLUMN IF NOT EXISTS beginner_assessments_passed INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS intermediate_assessments_passed INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS competent_assessments_passed INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS proficient_assessments_passed INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS expert_assessments_passed INTEGER DEFAULT 0;

-- 2. Update Stage Requirements (Delta Values from Story 6.2)
-- Beginner: 1 course, 2 assessments (Entry -> Intermediate)
UPDATE dreyfus_stage_requirements
SET required_courses = 1, required_assessments = 2
WHERE stage = 'beginner';

-- Intermediate: 2 courses, 4 assessments (Intermediate -> Competent)
UPDATE dreyfus_stage_requirements
SET required_courses = 2, required_assessments = 4
WHERE stage = 'intermediate';

-- Competent: 2 courses, 6 assessments (Competent -> Proficient)
UPDATE dreyfus_stage_requirements
SET required_courses = 2, required_assessments = 6
WHERE stage = 'competent';

-- Proficient: 3 courses, 8 assessments (Proficient -> Expert)
UPDATE dreyfus_stage_requirements
SET required_courses = 3, required_assessments = 8
WHERE stage = 'proficient';

-- Expert: 4 courses, 10 assessments (Maintenance)
UPDATE dreyfus_stage_requirements
SET required_courses = 4, required_assessments = 10
WHERE stage = 'expert';


-- 3. Update Recalculation Function
CREATE OR REPLACE FUNCTION recalculate_dreyfus_progress(p_user_id UUID)
RETURNS VOID AS $$
DECLARE
  v_beginner_completed INTEGER;
  v_intermediate_completed INTEGER;
  v_competent_completed INTEGER;
  v_proficient_completed INTEGER;
  v_expert_completed INTEGER;
  
  v_beginner_assessments INTEGER;
  v_intermediate_assessments INTEGER;
  v_competent_assessments INTEGER;
  v_proficient_assessments INTEGER;
  v_expert_assessments INTEGER;
  
  v_total_assessments INTEGER;
BEGIN
  -- A. Calculate Course Counts per Stage
  SELECT COUNT(DISTINCT e.course_id) INTO v_beginner_completed
  FROM enrollments e
  JOIN courses c ON e.course_id = c.id
  WHERE e.user_id = p_user_id AND e.status = 'completed' AND e.progress_percentage = 100 AND e.deleted_at IS NULL AND c.dreyfus_stage = 'beginner';

  SELECT COUNT(DISTINCT e.course_id) INTO v_intermediate_completed
  FROM enrollments e
  JOIN courses c ON e.course_id = c.id
  WHERE e.user_id = p_user_id AND e.status = 'completed' AND e.progress_percentage = 100 AND e.deleted_at IS NULL AND c.dreyfus_stage = 'intermediate';

  SELECT COUNT(DISTINCT e.course_id) INTO v_competent_completed
  FROM enrollments e
  JOIN courses c ON e.course_id = c.id
  WHERE e.user_id = p_user_id AND e.status = 'completed' AND e.progress_percentage = 100 AND e.deleted_at IS NULL AND c.dreyfus_stage = 'competent';

  SELECT COUNT(DISTINCT e.course_id) INTO v_proficient_completed
  FROM enrollments e
  JOIN courses c ON e.course_id = c.id
  WHERE e.user_id = p_user_id AND e.status = 'completed' AND e.progress_percentage = 100 AND e.deleted_at IS NULL AND c.dreyfus_stage = 'proficient';

  SELECT COUNT(DISTINCT e.course_id) INTO v_expert_completed
  FROM enrollments e
  JOIN courses c ON e.course_id = c.id
  WHERE e.user_id = p_user_id AND e.status = 'completed' AND e.progress_percentage = 100 AND e.deleted_at IS NULL AND c.dreyfus_stage = 'expert';

  -- B. Calculate Assessment Counts per Stage
  -- Link: attempt -> assessment -> module -> course (dreyfus_stage)
  
  -- Beginner Assessments
  SELECT COUNT(DISTINCT saa.assessment_id) INTO v_beginner_assessments
  FROM student_assessment_attempts saa
  JOIN assessments a ON saa.assessment_id = a.id
  JOIN modules m ON a.module_id = m.id
  JOIN courses c ON m.course_id = c.id
  WHERE saa.user_id = p_user_id AND saa.passed = TRUE AND saa.deleted_at IS NULL AND c.dreyfus_stage = 'beginner';

  -- Intermediate Assessments
  SELECT COUNT(DISTINCT saa.assessment_id) INTO v_intermediate_assessments
  FROM student_assessment_attempts saa
  JOIN assessments a ON saa.assessment_id = a.id
  JOIN modules m ON a.module_id = m.id
  JOIN courses c ON m.course_id = c.id
  WHERE saa.user_id = p_user_id AND saa.passed = TRUE AND saa.deleted_at IS NULL AND c.dreyfus_stage = 'intermediate';

  -- Competent Assessments
  SELECT COUNT(DISTINCT saa.assessment_id) INTO v_competent_assessments
  FROM student_assessment_attempts saa
  JOIN assessments a ON saa.assessment_id = a.id
  JOIN modules m ON a.module_id = m.id
  JOIN courses c ON m.course_id = c.id
  WHERE saa.user_id = p_user_id AND saa.passed = TRUE AND saa.deleted_at IS NULL AND c.dreyfus_stage = 'competent';

  -- Proficient Assessments
  SELECT COUNT(DISTINCT saa.assessment_id) INTO v_proficient_assessments
  FROM student_assessment_attempts saa
  JOIN assessments a ON saa.assessment_id = a.id
  JOIN modules m ON a.module_id = m.id
  JOIN courses c ON m.course_id = c.id
  WHERE saa.user_id = p_user_id AND saa.passed = TRUE AND saa.deleted_at IS NULL AND c.dreyfus_stage = 'proficient';

  -- Expert Assessments
  SELECT COUNT(DISTINCT saa.assessment_id) INTO v_expert_assessments
  FROM student_assessment_attempts saa
  JOIN assessments a ON saa.assessment_id = a.id
  JOIN modules m ON a.module_id = m.id
  JOIN courses c ON m.course_id = c.id
  WHERE saa.user_id = p_user_id AND saa.passed = TRUE AND saa.deleted_at IS NULL AND c.dreyfus_stage = 'expert';

  -- Total Assessments (Legacy support)
  v_total_assessments := v_beginner_assessments + v_intermediate_assessments + v_competent_assessments + v_proficient_assessments + v_expert_assessments;

  -- C. Update Dreyfus Progression Record
  INSERT INTO dreyfus_progression (
    user_id, 
    current_stage,
    beginner_courses_completed,
    intermediate_courses_completed,
    competent_courses_completed,
    proficient_courses_completed,
    expert_courses_completed,
    beginner_assessments_passed,
    intermediate_assessments_passed,
    competent_assessments_passed,
    proficient_assessments_passed,
    expert_assessments_passed,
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
    v_beginner_assessments,
    v_intermediate_assessments,
    v_competent_assessments,
    v_proficient_assessments,
    v_expert_assessments,
    v_total_assessments,
    NOW()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    beginner_courses_completed = EXCLUDED.beginner_courses_completed,
    intermediate_courses_completed = EXCLUDED.intermediate_courses_completed,
    competent_courses_completed = EXCLUDED.competent_courses_completed,
    proficient_courses_completed = EXCLUDED.proficient_courses_completed,
    expert_courses_completed = EXCLUDED.expert_courses_completed,
    beginner_assessments_passed = EXCLUDED.beginner_assessments_passed,
    intermediate_assessments_passed = EXCLUDED.intermediate_assessments_passed,
    competent_assessments_passed = EXCLUDED.competent_assessments_passed,
    proficient_assessments_passed = EXCLUDED.proficient_assessments_passed,
    expert_assessments_passed = EXCLUDED.expert_assessments_passed,
    total_assessments_passed = EXCLUDED.total_assessments_passed,
    updated_at = NOW();

  -- D. Recalculate Stage
  PERFORM calculate_dreyfus_stage(p_user_id);
  
  -- Explicitly update stage here from function result
  UPDATE dreyfus_progression
  SET current_stage = calculate_dreyfus_stage(p_user_id)::dreyfus_stage_enum
  WHERE user_id = p_user_id;

END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 4. Update Stage Calculation Function
-- Now checks if user has met requirements for *current* stage to advance to *next*
CREATE OR REPLACE FUNCTION calculate_dreyfus_stage(p_user_id UUID)
RETURNS TEXT AS $$
DECLARE
  v_prog dreyfus_progression%ROWTYPE;
  v_reqs dreyfus_stage_requirements%ROWTYPE;
  v_next_stage TEXT;
BEGIN
  -- Get current progression
  SELECT * INTO v_prog FROM dreyfus_progression WHERE user_id = p_user_id;
  
  -- If no record, default to beginner
  IF v_prog IS NULL THEN
    RETURN 'beginner';
  END IF;

  -- Logic: Check if current stage requirements are met to advance
  
  -- 1. Check Beginner -> Intermediate
  IF v_prog.current_stage = 'beginner' THEN
    SELECT * INTO v_reqs FROM dreyfus_stage_requirements WHERE stage = 'beginner';
    IF v_prog.beginner_courses_completed >= v_reqs.required_courses AND 
       v_prog.beginner_assessments_passed >= v_reqs.required_assessments THEN
       RETURN 'intermediate';
    END IF;
  END IF;

  -- 2. Check Intermediate -> Competent
  IF v_prog.current_stage = 'intermediate' THEN
    SELECT * INTO v_reqs FROM dreyfus_stage_requirements WHERE stage = 'intermediate';
    IF v_prog.intermediate_courses_completed >= v_reqs.required_courses AND 
       v_prog.intermediate_assessments_passed >= v_reqs.required_assessments THEN
       RETURN 'competent';
    END IF;
  END IF;

  -- 3. Check Competent -> Proficient
  IF v_prog.current_stage = 'competent' THEN
    SELECT * INTO v_reqs FROM dreyfus_stage_requirements WHERE stage = 'competent';
    IF v_prog.competent_courses_completed >= v_reqs.required_courses AND 
       v_prog.competent_assessments_passed >= v_reqs.required_assessments THEN
       RETURN 'proficient';
    END IF;
  END IF;
  
  -- 4. Check Proficient -> Expert
  IF v_prog.current_stage = 'proficient' THEN
    SELECT * INTO v_reqs FROM dreyfus_stage_requirements WHERE stage = 'proficient';
    IF v_prog.proficient_courses_completed >= v_reqs.required_courses AND 
       v_prog.proficient_assessments_passed >= v_reqs.required_assessments THEN
       RETURN 'expert';
    END IF;
  END IF;

  -- Default: Return current stage (no change)
  RETURN v_prog.current_stage::TEXT;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Backfill Data
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN SELECT id FROM profiles LOOP
    PERFORM recalculate_dreyfus_progress(r.id);
  END LOOP;
END $$;
