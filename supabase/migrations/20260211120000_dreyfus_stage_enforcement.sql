-- ============================================================================
-- Migration: Dreyfus Stage Prerequisite Enforcement (Story 6.3)
-- Created: 2026-02-11
-- Description: Enforce Dreyfus stage prerequisites for course enrollment.
-- ============================================================================

-- Function to check if a user can enroll in a course based on Dreyfus stage
CREATE OR REPLACE FUNCTION can_enroll_in_course(p_user_id UUID, p_course_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    v_user_stage dreyfus_stage_enum;
    v_course_stage dreyfus_stage_enum;
    v_is_admin BOOLEAN;
    v_is_teacher BOOLEAN;
BEGIN
    -- 1. Check if user is admin or teacher (bypass)
    SELECT EXISTS (
        SELECT 1 FROM profile_roles pr
        JOIN roles r ON r.id = pr.role_id
        WHERE pr.user_id = p_user_id
          AND r.name IN ('admin', 'teacher')
          AND pr.deleted_at IS NULL
    ) INTO v_is_admin;

    IF v_is_admin THEN
        RETURN TRUE;
    END IF;

    -- 2. Get course stage
    SELECT dreyfus_stage INTO v_course_stage
    FROM courses
    WHERE id = p_course_id;

    -- 3. If course is beginner, anyone can enroll
    IF v_course_stage = 'beginner' THEN
        RETURN TRUE;
    END IF;

    -- 4. Get user's current stage
    SELECT current_stage INTO v_user_stage
    FROM dreyfus_progression
    WHERE user_id = p_user_id
      AND deleted_at IS NULL;

    -- If no progression record, default to beginner
    IF v_user_stage IS NULL THEN
        v_user_stage := 'beginner';
    END IF;

    -- 5. Compare stages (ENUMs preserve order: beginner < intermediate < competent < proficient < expert)
    RETURN v_user_stage >= v_course_stage;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update RLS Policies for enrollments
-- Drop old policy
DROP POLICY IF EXISTS "Users can create their own enrollments" ON enrollments;

-- Create new policy with Dreyfus stage check
CREATE POLICY "Users can create their own enrollments"
  ON enrollments FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND
    can_enroll_in_course(auth.uid(), course_id)
  );

COMMENT ON FUNCTION can_enroll_in_course IS 'Checks if student meets the Dreyfus stage requirement for a course';
