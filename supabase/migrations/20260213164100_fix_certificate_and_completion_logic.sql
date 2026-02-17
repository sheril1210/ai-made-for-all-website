-- ============================================================================
-- Migration: Strict Course Completion & Certificate Logic
-- Description: Ensures courses are only marked 'completed' and certificates 
--              are only issued after ALL published assessments are passed.
-- ============================================================================

-- 1. Redefine get_course_progress to require passing ALL assessments
CREATE OR REPLACE FUNCTION get_course_progress(p_user_id UUID, p_course_id UUID)
RETURNS INTEGER AS $$
DECLARE
  v_total_modules INTEGER;
  v_completed_modules INTEGER;
  v_progress INTEGER;
BEGIN
  -- A. Get Count of Active Modules (Denominator)
  SELECT COUNT(*) INTO v_total_modules
  FROM modules
  WHERE course_id = p_course_id
    AND deleted_at IS NULL;

  -- B. Get Count of Completed Modules (Numerator)
  -- A module is considered completed ONLY if:
  -- 1. It HAS no published assessments AND status = 'completed' in module_progress
  -- OR
  -- 2. It HAS published assessments AND ALL of them have been PASSED by the user
  SELECT COUNT(DISTINCT m.id) INTO v_completed_modules
  FROM modules m
  WHERE m.course_id = p_course_id
    AND m.deleted_at IS NULL
    AND (
      -- Case 1: Module has no published assessments, content must be completed
      (
        NOT EXISTS (
          SELECT 1 FROM assessments a 
          WHERE a.module_id = m.id 
            AND a.status = 'published' 
            AND a.deleted_at IS NULL
        )
        AND EXISTS (
          SELECT 1 FROM module_progress mp 
          WHERE mp.module_id = m.id 
            AND mp.user_id = p_user_id 
            AND mp.status = 'completed' 
            AND mp.deleted_at IS NULL
        )
      )
      OR
      -- Case 2: Module has published assessments, ALL must be passed
      (
        EXISTS (
          SELECT 1 FROM assessments a
          WHERE a.module_id = m.id
            AND a.status = 'published'
            AND a.deleted_at IS NULL
        )
        AND NOT EXISTS (
          -- Find any assessment in this module that HAS NOT been passed
          SELECT 1 FROM assessments a
          WHERE a.module_id = m.id
            AND a.status = 'published'
            AND a.deleted_at IS NULL
            AND NOT EXISTS (
              SELECT 1 FROM student_assessment_attempts saa
              WHERE saa.assessment_id = a.id
                AND saa.user_id = p_user_id
                AND saa.passed = TRUE
                AND saa.deleted_at IS NULL
            )
        )
      )
    );

  -- C. Calculate Percentage
  IF v_total_modules = 0 THEN
    RETURN 0;
  END IF;

  v_progress := FLOOR((v_completed_modules::DECIMAL / v_total_modules::DECIMAL) * 100);

  -- Max 100%
  IF v_progress > 100 THEN
    v_progress := 100;
  END IF;

  RETURN v_progress;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Update Enrollment Recalculation Function
-- (Re-applying to ensure it uses the strictly updated get_course_progress)
CREATE OR REPLACE FUNCTION update_enrollment_progress_record(p_user_id UUID, p_course_id UUID)
RETURNS VOID AS $$
DECLARE
  v_current_progress INTEGER;
  v_new_progress INTEGER;
BEGIN
  -- Get current progress to check for changes
  SELECT progress_percentage INTO v_current_progress
  FROM enrollments
  WHERE user_id = p_user_id AND course_id = p_course_id AND deleted_at IS NULL;

  -- Calculate new progress
  v_new_progress := get_course_progress(p_user_id, p_course_id);

  -- Update enrollment
  UPDATE enrollments
  SET
    progress_percentage = v_new_progress,
    last_accessed_at = now(),
    status = CASE
      WHEN v_new_progress = 100 THEN 'completed'::enrollment_status_enum
      ELSE 'active'::enrollment_status_enum
    END,
    completed_at = CASE
      WHEN v_new_progress = 100 THEN COALESCE(completed_at, now())
      ELSE NULL -- Revert to NULL if it was prematurely completed
    END,
    updated_at = now()
  WHERE user_id = p_user_id
    AND course_id = p_course_id
    AND deleted_at IS NULL;

  -- If course transitioned to 100% just now, trigger Dreyfus recalculation
  IF v_new_progress = 100 AND (v_current_progress IS NULL OR v_current_progress < 100) THEN
     PERFORM recalculate_dreyfus_progress(p_user_id);
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Data Repair: Recalculate all active enrollments
-- This will fix the status for users who have 100% progress but haven't passed assessments
DO $$
DECLARE
  r RECORD;
BEGIN
  RAISE NOTICE 'Starting enrollment data repair for strict assessment logic...';
  
  FOR r IN SELECT user_id, course_id FROM enrollments WHERE deleted_at IS NULL
  LOOP
    PERFORM update_enrollment_progress_record(r.user_id, r.course_id);
  END LOOP;
  
  RAISE NOTICE 'Data repair completed.';
END $$;
