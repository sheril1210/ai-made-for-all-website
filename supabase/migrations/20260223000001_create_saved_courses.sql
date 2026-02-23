-- ============================================================================
-- Migration: Saved Courses / Wishlist
-- Created: 2026-02-23
-- Story: 3.x - Save for Later Functionality
-- ============================================================================

CREATE TABLE IF NOT EXISTS saved_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE (user_id, course_id)
);

COMMENT ON TABLE saved_courses IS 'User saved courses (wishlist/save for later)';

-- Enable RLS
ALTER TABLE saved_courses ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can manage their own saved courses"
  ON saved_courses FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage all saved courses"
  ON saved_courses FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Index for performance
CREATE INDEX idx_saved_courses_user_id ON saved_courses(user_id);
