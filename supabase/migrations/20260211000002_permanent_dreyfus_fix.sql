-- ============================================================================
-- Migration: Permanent Dreyfus Progression Fix
-- Description: 
-- 1. Updates dreyfus_stage_requirements with SPECIFIC values from user.
-- 2. Corrects recalculate_dreyfus_progress to count assessments by stage.
-- 3. Updates calculate_dreyfus_stage to check current stage requirements.
-- 4. Forces full recalculation.
-- ============================================================================

-- 1. Update Stage Requirements (Strictly following user specification)
INSERT INTO dreyfus_stage_requirements (stage, required_courses, required_assessments, next_stage)
VALUES 
  ('beginner', 1, 2, 'intermediate'),       -- 🌱 Beginner: 1 course, 2 assess -> Intermediate
  ('intermediate', 2, 4, 'competent'),      -- 🌿 Intermediate: 2 courses, 4 assess -> Competent
  ('competent', 2, 6, 'proficient'),       -- 🌳 Competent: 2 courses, 6 assess -> Proficient
  ('proficient', 3, 8, 'expert'),          -- 🌲 Proficient: 3 courses, 8 assess -> Expert
  ('expert', 4, 10, NULL)                  -- ⭐ Expert: 4 courses, 10 assess (Maintenance)
ON CONFLICT (stage) DO UPDATE SET
  required_courses = EXCLUDED.required_courses,
  required_assessments = EXCLUDED.required_assessments,
  next_stage = EXCLUDED.next_stage;

-- 2. Redefine Recalculation Function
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

  -- B. Calculate Assessment Counts per Stage (Strictly linked to course stage)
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

  -- D. Recalculate Stage and persist it
  UPDATE dreyfus_progression
  SET current_stage = calculate_dreyfus_stage(p_user_id)::dreyfus_stage_enum
  WHERE user_id = p_user_id;

END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Redefine Stage Calculation Function (Improved Logic)
CREATE OR REPLACE FUNCTION calculate_dreyfus_stage(p_user_id UUID)
RETURNS TEXT AS $$
DECLARE
  v_prog dreyfus_progression%ROWTYPE;
  v_reqs dreyfus_stage_requirements%ROWTYPE;
  v_potential_stage dreyfus_stage_enum := 'beginner';
BEGIN
  -- Get current progression
  SELECT * INTO v_prog FROM dreyfus_progression WHERE user_id = p_user_id;
  
  -- If no record, default to beginner
  IF v_prog IS NULL THEN
    RETURN 'beginner';
  END IF;

  -- Strategy: Start from beginner and see how far the user CAN go
  v_potential_stage := 'beginner';

  -- 1. Can we reach Intermediate?
  SELECT * INTO v_reqs FROM dreyfus_stage_requirements WHERE stage = 'beginner';
  IF v_prog.beginner_courses_completed >= v_reqs.required_courses AND 
     v_prog.beginner_assessments_passed >= v_reqs.required_assessments THEN
     v_potential_stage := 'intermediate';
     
     -- 2. Can we reach Competent?
     SELECT * INTO v_reqs FROM dreyfus_stage_requirements WHERE stage = 'intermediate';
     IF v_prog.intermediate_courses_completed >= v_reqs.required_courses AND 
        v_prog.intermediate_assessments_passed >= v_reqs.required_assessments THEN
        v_potential_stage := 'competent';
        
        -- 3. Can we reach Proficient?
        SELECT * INTO v_reqs FROM dreyfus_stage_requirements WHERE stage = 'competent';
        IF v_prog.competent_courses_completed >= v_reqs.required_courses AND 
           v_prog.competent_assessments_passed >= v_reqs.required_assessments THEN
           v_potential_stage := 'proficient';
           
           -- 4. Can we reach Expert?
           SELECT * INTO v_reqs FROM dreyfus_stage_requirements WHERE stage = 'proficient';
           IF v_prog.proficient_courses_completed >= v_reqs.required_courses AND 
              v_prog.proficient_assessments_passed >= v_reqs.required_assessments THEN
              v_potential_stage := 'expert';
           END IF;
        END IF;
     END IF;
  END IF;

  RETURN v_potential_stage::TEXT;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Force Recalculation for All Users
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
