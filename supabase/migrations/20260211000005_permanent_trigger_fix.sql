-- ============================================================================
-- Migration: Permanent Dreyfus Progression Fix with Triggers
-- Description:
-- 1. Corrects dreyfus_stage_requirements for ALL stages.
-- 2. Implements a robust recalculate_dreyfus_progress function.
-- 3. Adds triggers to enrollments and student_assessment_attempts.
-- 4. Corrects calculate_dreyfus_stage to use the proper requirements.
-- ============================================================================

-- 1. Ensure Requirements are EXACTLY as specified
INSERT INTO dreyfus_stage_requirements (stage, required_courses, required_assessments, next_stage)
VALUES 
  ('beginner', 1, 2, 'intermediate'),       -- 🌱 Beginner: 1 course, 2 assess
  ('intermediate', 2, 4, 'competent'),      -- 🌿 Intermediate: 2 courses, 4 assess
  ('competent', 2, 6, 'proficient'),       -- 🌳 Competent: 2 courses, 6 assess
  ('proficient', 3, 8, 'expert'),          -- 🌲 Proficient: 3 courses, 8 assess
  ('expert', 4, 10, NULL)                  -- ⭐ Expert: 4 courses, 10 assess
ON CONFLICT (stage) DO UPDATE SET
  required_courses = EXCLUDED.required_courses,
  required_assessments = EXCLUDED.required_assessments,
  next_stage = EXCLUDED.next_stage;

-- 2. Define Recalculation Function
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

  -- B. Calculate Assessment Counts per Stage (Linked to course stage)
  SELECT COUNT(DISTINCT saa.assessment_id) INTO v_beginner_assessments
  FROM student_assessment_attempts saa
  JOIN assessments a ON saa.assessment_id = a.id
  JOIN modules m ON a.module_id = m.id
  JOIN courses c ON m.course_id = c.id
  WHERE saa.user_id = p_user_id AND saa.passed = TRUE AND saa.deleted_at IS NULL AND c.dreyfus_stage = 'beginner';

  SELECT COUNT(DISTINCT saa.assessment_id) INTO v_intermediate_assessments
  FROM student_assessment_attempts saa
  JOIN assessments a ON saa.assessment_id = a.id
  JOIN modules m ON a.module_id = m.id
  JOIN courses c ON m.course_id = c.id
  WHERE saa.user_id = p_user_id AND saa.passed = TRUE AND saa.deleted_at IS NULL AND c.dreyfus_stage = 'intermediate';

  SELECT COUNT(DISTINCT saa.assessment_id) INTO v_competent_assessments
  FROM student_assessment_attempts saa
  JOIN assessments a ON saa.assessment_id = a.id
  JOIN modules m ON a.module_id = m.id
  JOIN courses c ON m.course_id = c.id
  WHERE saa.user_id = p_user_id AND saa.passed = TRUE AND saa.deleted_at IS NULL AND c.dreyfus_stage = 'competent';

  SELECT COUNT(DISTINCT saa.assessment_id) INTO v_proficient_assessments
  FROM student_assessment_attempts saa
  JOIN assessments a ON saa.assessment_id = a.id
  JOIN modules m ON a.module_id = m.id
  JOIN courses c ON m.course_id = c.id
  WHERE saa.user_id = p_user_id AND saa.passed = TRUE AND saa.deleted_at IS NULL AND c.dreyfus_stage = 'proficient';

  SELECT COUNT(DISTINCT saa.assessment_id) INTO v_expert_assessments
  FROM student_assessment_attempts saa
  JOIN assessments a ON saa.assessment_id = a.id
  JOIN modules m ON a.module_id = m.id
  JOIN courses c ON m.course_id = c.id
  WHERE saa.user_id = p_user_id AND saa.passed = TRUE AND saa.deleted_at IS NULL AND c.dreyfus_stage = 'expert';

  v_total_assessments := COALESCE(v_beginner_assessments, 0) + COALESCE(v_intermediate_assessments, 0) + 
                         COALESCE(v_competent_assessments, 0) + COALESCE(v_proficient_assessments, 0) + 
                         COALESCE(v_expert_assessments, 0);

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
    'beginner', 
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

-- 3. Redefine Stage Calculation Function
CREATE OR REPLACE FUNCTION calculate_dreyfus_stage(p_user_id UUID)
RETURNS TEXT AS $$
DECLARE
  v_prog dreyfus_progression%ROWTYPE;
  v_reqs dreyfus_stage_requirements%ROWTYPE;
  v_potential_stage dreyfus_stage_enum := 'beginner';
BEGIN
  SELECT * INTO v_prog FROM dreyfus_progression WHERE user_id = p_user_id;
  IF v_prog IS NULL THEN RETURN 'beginner'; END IF;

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

-- 4. Add Triggers for Automatic Recalculation
CREATE OR REPLACE FUNCTION trigger_recalculate_dreyfus_progress()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM recalculate_dreyfus_progress(NEW.user_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enrollment trigger
DROP TRIGGER IF EXISTS tr_recalculate_on_enrollment ON enrollments;
CREATE TRIGGER tr_recalculate_on_enrollment
AFTER INSERT OR UPDATE OF status, progress_percentage, deleted_at ON enrollments
FOR EACH ROW
EXECUTE FUNCTION trigger_recalculate_dreyfus_progress();

-- Assessment trigger
DROP TRIGGER IF EXISTS tr_recalculate_on_assessment ON student_assessment_attempts;
CREATE TRIGGER tr_recalculate_on_assessment
AFTER INSERT OR UPDATE OF passed, deleted_at ON student_assessment_attempts
FOR EACH ROW
EXECUTE FUNCTION trigger_recalculate_dreyfus_progress();

-- 5. Final Recalculation for All Users
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN SELECT id FROM profiles LOOP
    PERFORM recalculate_dreyfus_progress(r.id);
  END LOOP;
END $$;
