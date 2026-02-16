-- ============================================================================
-- Migration: Fix Assessment Course Unlock (Story 6.2/6.3)
-- Description: Ensures that passing an assessment correctly triggers
--              module and course completion, unlocking the learning path.
-- ============================================================================

-- 1. Redefine get_course_progress to be more inclusive of assessments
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
  -- A module is considered completed if:
  -- 1. It HAS no published assessment AND status = 'completed' in module_progress
  -- OR
  -- 2. It HAS a published assessment AND it has been PASSED by the user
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
      -- Case 2: Module has published assessments, at least one passed
      EXISTS (
        SELECT 1 FROM assessments a
        JOIN student_assessment_attempts saa ON saa.assessment_id = a.id
        WHERE a.module_id = m.id
          AND a.status = 'published'
          AND a.deleted_at IS NULL
          AND saa.user_id = p_user_id
          AND saa.passed = TRUE
          AND saa.deleted_at IS NULL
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

-- 2. Create a generic enrollment update function to avoid duplication
CREATE OR REPLACE FUNCTION update_enrollment_progress_record(p_user_id UUID, p_course_id UUID)
RETURNS VOID AS $$
DECLARE
  v_progress INTEGER;
BEGIN
  -- Calculate new progress
  v_progress := get_course_progress(p_user_id, p_course_id);

  UPDATE enrollments
  SET
    progress_percentage = v_progress,
    last_accessed_at = now(),
    status = CASE
      WHEN v_progress = 100 THEN 'completed'::enrollment_status_enum
      ELSE 'active'::enrollment_status_enum
    END,
    completed_at = CASE
      WHEN v_progress = 100 THEN COALESCE(completed_at, now())
      ELSE NULL
    END,
    updated_at = now()
  WHERE user_id = p_user_id
    AND course_id = p_course_id
    AND deleted_at IS NULL;

  -- If course completed, also trigger Dreyfus recalculation 
  -- (Triggered by enrollment update in some schemas, but being explicit is safer if trigger is missing)
  IF v_progress = 100 THEN
     PERFORM recalculate_dreyfus_progress(p_user_id);
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Update existing module_progress trigger to use this new logic
CREATE OR REPLACE FUNCTION update_enrollment_progress_trigger()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM update_enrollment_progress_record(NEW.user_id, NEW.course_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- (Rebind module progress trigger)
DROP TRIGGER IF EXISTS module_progress_update_enrollment ON module_progress;
CREATE TRIGGER module_progress_update_enrollment
AFTER INSERT OR UPDATE ON module_progress
FOR EACH ROW
EXECUTE FUNCTION update_enrollment_progress_trigger();

-- 4. NEW: Create Trigger for Assessment Completion
CREATE OR REPLACE FUNCTION trigger_recalc_enrollment_on_assessment()
RETURNS TRIGGER AS $$
DECLARE
  v_course_id UUID;
  v_module_id UUID;
  v_all_passed BOOLEAN;
BEGIN
  -- Only trigger on PASS
  IF NEW.passed = TRUE AND (OLD.passed IS NULL OR OLD.passed = FALSE) THEN
    -- Find the course and module associated with this assessment
    SELECT m.course_id, m.id INTO v_course_id, v_module_id
    FROM assessments a
    JOIN modules m ON a.module_id = m.id
    WHERE a.id = NEW.assessment_id
    LIMIT 1;

    IF v_course_id IS NOT NULL AND v_module_id IS NOT NULL THEN
      -- Check if ALL assessments for this module are now passed
      SELECT NOT EXISTS (
        SELECT 1 FROM assessments a
        WHERE a.module_id = v_module_id
          AND a.status = 'published'
          AND a.deleted_at IS NULL
          AND NOT EXISTS (
            SELECT 1 FROM student_assessment_attempts saa
            WHERE saa.assessment_id = a.id
              AND saa.user_id = NEW.user_id
              AND saa.passed = TRUE
              AND saa.deleted_at IS NULL
          )
      ) INTO v_all_passed;

      IF v_all_passed THEN
        -- 1. Mark the specific module as completed in module_progress
        INSERT INTO module_progress (user_id, module_id, course_id, status, progress_percentage, completed_at, updated_at)
        VALUES (NEW.user_id, v_module_id, v_course_id, 'completed', 100, now(), now())
        ON CONFLICT (user_id, module_id) DO UPDATE SET 
          status = 'completed', 
          progress_percentage = 100, 
          completed_at = COALESCE(module_progress.completed_at, now()),
          updated_at = now()
        WHERE module_progress.deleted_at IS NULL;
      ELSE
        -- Update progress percentage slightly? 
        -- For now, we just ensure it's NOT marked completed/100% until ALL are passed.
        -- We can update it based on the ratio of passed assessments if needed.
        UPDATE module_progress
        SET updated_at = now()
        WHERE user_id = NEW.user_id AND module_id = v_module_id;
      END IF;

      -- 2. Recalculate enrollment progress
      PERFORM update_enrollment_progress_record(NEW.user_id, v_course_id);
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_assessment_pass_update_enrollment ON student_assessment_attempts;
CREATE TRIGGER on_assessment_pass_update_enrollment
AFTER INSERT OR UPDATE ON student_assessment_attempts
FOR EACH ROW
EXECUTE FUNCTION trigger_recalc_enrollment_on_assessment();

-- 5. Backfill: Fix any stuck enrollments
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN SELECT user_id, course_id FROM enrollments WHERE deleted_at IS NULL
  LOOP
    PERFORM update_enrollment_progress_record(r.user_id, r.course_id);
  END LOOP;
END $$;
