-- Fix get_course_progress to strictly count only progress for ACTIVE modules.
-- This prevents "ghost" records (progress for deleted modules) from inflating the completion count.

CREATE OR REPLACE FUNCTION get_course_progress(p_user_id UUID, p_course_id UUID)
RETURNS INTEGER AS $$
DECLARE
  v_total_modules INTEGER;
  v_completed_modules INTEGER;
  v_progress INTEGER;
BEGIN
  -- 1. Get Count of Active Modules (Denominator)
  SELECT COUNT(*) INTO v_total_modules
  FROM modules
  WHERE course_id = p_course_id
    AND deleted_at IS NULL;

  -- 2. Get Count of Completed Modules that are ALSO Active (Numerator)
  -- We perform a JOIN or EXISTS check to ensure we don't count progress for deleted modules
  SELECT COUNT(DISTINCT mp.module_id) INTO v_completed_modules
  FROM module_progress mp
  JOIN modules m ON mp.module_id = m.id
  WHERE mp.user_id = p_user_id
    AND mp.course_id = p_course_id
    AND mp.status = 'completed'
    AND mp.deleted_at IS NULL
    AND m.deleted_at IS NULL; -- Crucial: Ensure the module itself is active

  -- 3. Calculate Percentage
  IF v_total_modules = 0 THEN
    RETURN 0;
  END IF;

  v_progress := ROUND((v_completed_modules::DECIMAL / v_total_modules::DECIMAL) * 100);

  -- Ensure we don't return > 100 (though logic above should prevent it)
  IF v_progress > 100 THEN
    RETURN 100;
  END IF;

  RETURN v_progress;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
