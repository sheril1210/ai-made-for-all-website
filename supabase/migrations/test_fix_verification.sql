-- Verification Script: Test Assessment Logic Fix
-- This script sets up a test scenario to verify that:
-- 1. Assessments are counted per stage
-- 2. Stage advancement respects per-stage requirements

DO $$
DECLARE
  v_user_id UUID;
  v_beginner_course_id UUID;
  v_intermediate_course_id UUID;
  v_module_beg UUID;
  v_module_int UUID;
  v_assessment_beg UUID;
  v_assessment_int UUID;
  v_prog RECORD;
BEGIN
  -- 1. Create a Test User
  INSERT INTO auth.users (id, email) VALUES (gen_random_uuid(), 'test_progression_fix@example.com') RETURNING id INTO v_user_id;
  INSERT INTO profiles (id, full_name, role) VALUES (v_user_id, 'Test User', 'student');

  -- 2. Ensure Courses Exist (One Beginner, One Intermediate)
  -- Beginner Course
  INSERT INTO courses (title, slug, dreyfus_stage, status) 
  VALUES ('Test Beginner Course', 'test-beg-1', 'beginner', 'published') 
  ON CONFLICT DO NOTHING;
  
  SELECT id INTO v_beginner_course_id FROM courses WHERE slug = 'test-beg-1';
  
  -- Intermediate Course
  INSERT INTO courses (title, slug, dreyfus_stage, status) 
  VALUES ('Test Intermediate Course', 'test-int-1', 'intermediate', 'published') 
  ON CONFLICT DO NOTHING;
  
  SELECT id INTO v_intermediate_course_id FROM courses WHERE slug = 'test-int-1';

  -- 3. Create Modules & Assessments
  -- Beginner Module & Assessment
  INSERT INTO modules (course_id, title, slug, sequence) VALUES (v_beginner_course_id, 'Beg Mod 1', 'beg-mod-1', 1) RETURNING id INTO v_module_beg;
  INSERT INTO assessments (module_id, title, assessment_type, status) VALUES (v_module_beg, 'Beg Assess 1', 'mcq', 'published') RETURNING id INTO v_assessment_beg;
  
  -- Intermediate Module & Assessment
  INSERT INTO modules (course_id, title, slug, sequence) VALUES (v_intermediate_course_id, 'Int Mod 1', 'int-mod-1', 1) RETURNING id INTO v_module_int;
  INSERT INTO assessments (module_id, title, assessment_type, status) VALUES (v_module_int, 'Int Assess 1', 'mcq', 'published') RETURNING id INTO v_assessment_int;

  -- 4. Enroll User in Beginner Course & Complete it
  INSERT INTO enrollments (user_id, course_id, status, progress_percentage) VALUES (v_user_id, v_beginner_course_id, 'completed', 100);
  
  -- 5. Pass Beginner Assessment (Simulate 2 passes to meet reqs - actually we just need count)
  -- Requirement for Beginner is 2 assessments. Let's insert 2 attempts for the same assessment (or different ones if strict, but unique assessment count is usually distince assessment_id)
  -- Wait, the SQL counts DISTINCT assessment_id. So we need 2 assessments.
  
  -- Create another beginner assessment
  DECLARE v_assessment_beg_2 UUID;
  BEGIN
      INSERT INTO assessments (module_id, title, assessment_type, status) VALUES (v_module_beg, 'Beg Assess 2', 'mcq', 'published') RETURNING id INTO v_assessment_beg_2;
      
      INSERT INTO student_assessment_attempts (user_id, assessment_id, status, passed, score) VALUES (v_user_id, v_assessment_beg_2, 'graded', TRUE, 100);
  END;

  INSERT INTO student_assessment_attempts (user_id, assessment_id, status, passed, score) VALUES (v_user_id, v_assessment_beg, 'graded', TRUE, 100);

  -- 6. Recalculate Logic
  PERFORM recalculate_dreyfus_progress(v_user_id);

  -- 7. Check Progression - Should be Intermediate (1 course, 2 assessments met)
  -- Wait, Beginner reqs updated to 1 course, 2 assessments.
  SELECT * INTO v_prog FROM dreyfus_progression WHERE user_id = v_user_id;
  
  RAISE NOTICE 'Stage after Beginner Work: %, Beg Assess Passed: %', v_prog.current_stage, v_prog.beginner_assessments_passed;
  
  IF v_prog.current_stage = 'intermediate' AND v_prog.beginner_assessments_passed = 2 THEN
    RAISE NOTICE '✅ Verification Passed: User advanced to Intermediate correctly.';
  ELSE
    RAISE NOTICE '❌ Verification Failed: User stage is % (Expected intermediate), Beg Assess is % (Expected 2)', v_prog.current_stage, v_prog.beginner_assessments_passed;
  END IF;
  
  -- 8. Verify Intermediate Assessments Count is 0
  IF v_prog.intermediate_assessments_passed = 0 THEN
    RAISE NOTICE '✅ Verification Passed: Intermediate assessments count is 0 (Clean slate).';
  ELSE
     RAISE NOTICE '❌ Verification Failed: Intermediate assessments count is % (Expected 0)', v_prog.intermediate_assessments_passed;
  END IF;

  -- 9. Cleanup
  DELETE FROM auth.users WHERE id = v_user_id;
  DELETE FROM courses WHERE id IN (v_beginner_course_id, v_intermediate_course_id);

END $$;
