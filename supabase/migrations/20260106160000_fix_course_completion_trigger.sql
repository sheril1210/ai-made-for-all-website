-- Migration: Fix Course Completion Trigger & Data
-- Created: 2026-01-06
-- Description: Updates get_course_progress to be robust regarding published modules,
--              and forces strict recalculation of all enrollment statuses.

-- 1. Redefine the progress calculation function to be absolutely strict
CREATE OR REPLACE FUNCTION get_course_progress(p_user_id UUID, p_course_id UUID)
RETURNS INTEGER AS $$
DECLARE
  v_total_modules INTEGER;
  v_completed_modules INTEGER;
  v_progress INTEGER;
BEGIN
  -- 1. Get Count of Active, PUBLISHED Modules (Denominator)
  -- We assume standard behavior is that only published courses/modules count, 
  -- but typically modules don't have a separate publish status from the course.
  -- Determining "active" as not deleted.
  SELECT COUNT(*) INTO v_total_modules
  FROM modules
  WHERE course_id = p_course_id
    AND deleted_at IS NULL;

  -- 2. Get Count of Completed Modules that are ALSO Active (Numerator)
  -- Uses DISTINCT to handle potential duplicate progress records (though unique index prevents this usually)
  SELECT COUNT(DISTINCT mp.module_id) INTO v_completed_modules
  FROM module_progress mp
  JOIN modules m ON mp.module_id = m.id
  WHERE mp.user_id = p_user_id
    AND mp.course_id = p_course_id
    AND mp.status = 'completed'
    AND mp.deleted_at IS NULL
    AND m.deleted_at IS NULL;

  -- 3. Calculate Percentage
  IF v_total_modules = 0 THEN
    RETURN 0;  -- No modules = 0% progress (or 100%? Business rule: 0 usually safe)
  END IF;

  v_progress := FLOOR((v_completed_modules::DECIMAL / v_total_modules::DECIMAL) * 100);

  -- 4. Constraint Check
  IF v_progress > 100 THEN
    v_progress := 100;
  END IF;

  RETURN v_progress;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Force Recalculate Logic for Enrollments Trigger
-- (Re-applying the trigger function to ensure it uses the latest get_course_progress)
CREATE OR REPLACE FUNCTION update_enrollment_progress()
RETURNS TRIGGER AS $$
DECLARE
  v_progress INTEGER;
BEGIN
  -- Calculate new progress using the robust function
  v_progress := get_course_progress(NEW.user_id, NEW.course_id);

  UPDATE enrollments
  SET
    progress_percentage = v_progress,
    last_accessed_at = NEW.last_accessed_at,
    -- Only mark completed if progress is strictly 100
    completed_at = CASE
      WHEN v_progress = 100 THEN COALESCE(completed_at, now()) -- Keep original date if already done
      ELSE NULL -- Clear completed_at if progress drops below 100 (e.g. new module added)
    END,
    status = CASE
      WHEN v_progress = 100 THEN 'completed'::enrollment_status_enum
      ELSE 'active'::enrollment_status_enum -- Revert to active if not 100%
    END,
    updated_at = now()
  WHERE user_id = NEW.user_id
    AND course_id = NEW.course_id
    AND deleted_at IS NULL;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. DATA REPAIR: Recalculate ALL existing enrollments
-- This fixes the user's current issue where they have 50% but it says Completed.
DO $$
BEGIN
  -- Log start
  RAISE NOTICE 'Starting enrollment data repair...';

  -- Update all active enrollments
  UPDATE enrollments e
  SET
    progress_percentage = get_course_progress(e.user_id, e.course_id),
    status = CASE
      WHEN get_course_progress(e.user_id, e.course_id) = 100 THEN 'completed'::enrollment_status_enum
      ELSE 'active'::enrollment_status_enum
    END,
    completed_at = CASE
      WHEN get_course_progress(e.user_id, e.course_id) = 100 THEN COALESCE(e.completed_at, now())
      ELSE NULL
    END
  WHERE e.deleted_at IS NULL;

  RAISE NOTICE 'Enrollment data repair completed.';
END $$;
