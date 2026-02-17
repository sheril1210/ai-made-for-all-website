-- ============================================================================
-- Migration: Backfill Dreyfus Progression for Existing Users
-- Purpose: Create initial 'Beginner' record for any users missing it
-- ============================================================================

INSERT INTO dreyfus_progression (
  user_id,
  current_stage,
  beginner_courses_completed,
  intermediate_courses_completed,
  competent_courses_completed,
  proficient_courses_completed,
  expert_courses_completed,
  total_assessments_passed,
  total_learning_hours
)
SELECT 
  p.id,
  'beginner',
  0, 0, 0, 0, 0, 0, 0
FROM profiles p
WHERE NOT EXISTS (
  SELECT 1 
  FROM dreyfus_progression dp 
  WHERE dp.user_id = p.id
);

-- Note: This ensures all existing users have a starting point.
-- The RLS fix (previous migration) allows NEW users to create their own record via the app.
-- This script fixes EXISTING users who might have logged in before the RLS fix or if the app logic failed.
