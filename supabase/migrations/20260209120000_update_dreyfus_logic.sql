-- ============================================================================
-- Migration: Update Dreyfus Calculation Logic (Epic 6)
-- Story: 6.1 - Dreyfus Progression Database Schema & Calculation Logic
-- ============================================================================

-- Update calculate_dreyfus_stage to use progress_percentage = 100
CREATE OR REPLACE FUNCTION calculate_dreyfus_stage(p_user_id UUID)
RETURNS TEXT AS $$
DECLARE
  v_beginner_count INTEGER;
  v_intermediate_count INTEGER;
  v_assessments_passed INTEGER;
  v_current_stage TEXT := 'beginner';
BEGIN
  -- Count completed courses by stage (strict progress check)
  SELECT
    COUNT(CASE WHEN c.dreyfus_stage = 'beginner' THEN 1 END),
    COUNT(CASE WHEN c.dreyfus_stage = 'intermediate' THEN 1 END)
  INTO v_beginner_count, v_intermediate_count
  FROM enrollments e
  JOIN courses c ON c.id = e.course_id
  WHERE e.user_id = p_user_id
    AND e.progress_percentage = 100 -- Changed from status = 'completed'
    AND e.deleted_at IS NULL
    AND c.deleted_at IS NULL;

  -- Count passed assessments
  SELECT COUNT(*)
  INTO v_assessments_passed
  FROM student_assessment_attempts
  WHERE user_id = p_user_id
    AND passed = TRUE
    AND deleted_at IS NULL;

  -- Determine stage based on requirements
  -- MVP: Beginner -> Intermediate only
  IF v_beginner_count >= 2 AND v_assessments_passed >= 4 THEN
    v_current_stage := 'intermediate';
  END IF;

  -- Future: Add logic for competent, proficient, expert

  RETURN v_current_stage;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Ensure stage requirements are seeded correctly
INSERT INTO dreyfus_stage_requirements (stage, required_courses, required_assessments, next_stage) VALUES
  ('beginner', 0, 0, 'intermediate'),
  ('intermediate', 2, 4, 'competent'),
  ('competent', 3, 6, 'proficient'),
  ('proficient', 4, 8, 'expert'),
  ('expert', 5, 10, NULL)
ON CONFLICT (stage) DO NOTHING;
