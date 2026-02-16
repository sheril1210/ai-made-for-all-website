-- Migration: Create increment_progression_counter RPC
-- Purpose: Atomically increment progression counters

CREATE OR REPLACE FUNCTION increment_progression_counter(p_user_id UUID, p_field TEXT)
RETURNS INTEGER AS $$
DECLARE
  v_new_value INTEGER;
BEGIN
  -- Validate field name to prevent SQL injection
  IF p_field NOT IN (
    'beginner_courses_completed',
    'intermediate_courses_completed',
    'competent_courses_completed',
    'proficient_courses_completed',
    'expert_courses_completed',
    'total_assessments_passed'
  ) THEN
    RAISE EXCEPTION 'Invalid field name: %', p_field;
  END IF;

  EXECUTE format('UPDATE dreyfus_progression SET %I = %I + 1, updated_at = NOW() WHERE user_id = $1 RETURNING %I', p_field, p_field, p_field)
  USING p_user_id
  INTO v_new_value;

  RETURN v_new_value;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
