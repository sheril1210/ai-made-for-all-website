-- ============================================================================
-- Migration: Learning Module Delivery & Progress Tracking Tables (Epic 4)
-- Created: 2025-12-11
-- Story: 4.1 - Database Schema for Progress Tracking
-- ============================================================================

-- ============================================================================
-- Enums
-- ============================================================================

CREATE TYPE module_progress_status_enum AS ENUM (
  'not_started',
  'in_progress',
  'completed'
);

-- ============================================================================
-- Table: module_progress (Student progress through modules)
-- ============================================================================

CREATE TABLE IF NOT EXISTS module_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  status module_progress_status_enum DEFAULT 'not_started' NOT NULL,
  progress_percentage INTEGER DEFAULT 0 CHECK (progress_percentage BETWEEN 0 AND 100),
  time_spent_seconds INTEGER DEFAULT 0,
  last_accessed_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE module_progress IS 'Student progress through course modules with autosave';
COMMENT ON COLUMN module_progress.course_id IS 'Denormalized for performance (avoid join in queries)';
COMMENT ON COLUMN module_progress.progress_percentage IS 'Video watch progress or content completion (0-100)';
COMMENT ON COLUMN module_progress.time_spent_seconds IS 'Total time spent on this module';

-- Add unique constraint excluding soft-deleted rows
CREATE UNIQUE INDEX idx_module_progress_user_module_unique
  ON module_progress(user_id, module_id)
  WHERE deleted_at IS NULL;

-- Indexes
CREATE INDEX idx_module_progress_user_id ON module_progress(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_module_progress_module_id ON module_progress(module_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_module_progress_course_id ON module_progress(course_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_module_progress_status ON module_progress(user_id, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_module_progress_last_accessed ON module_progress(user_id, last_accessed_at DESC) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE module_progress ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read their own progress"
  ON module_progress FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Users can insert their own progress"
  ON module_progress FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress"
  ON module_progress FOR UPDATE
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Teachers can read progress for enrolled students"
  ON module_progress FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'teacher'
        AND pr.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

CREATE POLICY "Parents can read their children's progress"
  ON module_progress FOR SELECT
  USING (
    is_parent_of(auth.uid(), user_id)
    AND deleted_at IS NULL
  );

CREATE POLICY "Service role can manage all progress"
  ON module_progress FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER module_progress_updated_at
BEFORE UPDATE ON module_progress
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Table: learning_sessions (Time tracking - ANALYTICS DATA, NO SOFT DELETE)
-- ============================================================================

CREATE TABLE IF NOT EXISTS learning_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  session_start TIMESTAMPTZ NOT NULL,
  session_end TIMESTAMPTZ,
  duration_seconds INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
  -- NO deleted_at - Immutable analytics data
);

COMMENT ON TABLE learning_sessions IS 'Learning session time tracking - IMMUTABLE analytics data (no soft delete)';
COMMENT ON COLUMN learning_sessions.session_end IS 'NULL = session still active';

-- Indexes
CREATE INDEX idx_learning_sessions_user_id ON learning_sessions(user_id);
CREATE INDEX idx_learning_sessions_module_id ON learning_sessions(module_id);
CREATE INDEX idx_learning_sessions_active ON learning_sessions(user_id, session_end) WHERE session_end IS NULL;
CREATE INDEX idx_learning_sessions_date_range ON learning_sessions(user_id, session_start);

-- Enable RLS
ALTER TABLE learning_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read their own sessions"
  ON learning_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own sessions"
  ON learning_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role can update sessions"
  ON learning_sessions FOR UPDATE
  USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Teachers can read student sessions"
  ON learning_sessions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'teacher'
        AND pr.deleted_at IS NULL
    )
  );

CREATE POLICY "Parents can read their children's sessions"
  ON learning_sessions FOR SELECT
  USING (is_parent_of(auth.uid(), user_id));

-- ============================================================================
-- Helper Functions
-- ============================================================================

-- Get user's current progress in a course (0-100)
CREATE OR REPLACE FUNCTION get_course_progress(p_user_id UUID, p_course_id UUID)
RETURNS INTEGER AS $$
  SELECT COALESCE(
    ROUND(
      (COUNT(CASE WHEN status = 'completed' THEN 1 END)::DECIMAL /
       NULLIF(COUNT(*)::DECIMAL, 0)) * 100
    ),
    0
  )::INTEGER
  FROM module_progress
  WHERE user_id = p_user_id
    AND course_id = p_course_id
    AND deleted_at IS NULL;
$$ LANGUAGE SQL SECURITY DEFINER;

-- Get user's last accessed module in a course (for "Continue Learning")
CREATE OR REPLACE FUNCTION get_last_accessed_module(p_user_id UUID, p_course_id UUID)
RETURNS UUID AS $$
  SELECT module_id
  FROM module_progress
  WHERE user_id = p_user_id
    AND course_id = p_course_id
    AND deleted_at IS NULL
  ORDER BY last_accessed_at DESC
  LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER;

-- Get total time spent on a course
CREATE OR REPLACE FUNCTION get_course_time_spent(p_user_id UUID, p_course_id UUID)
RETURNS INTEGER AS $$
  SELECT COALESCE(SUM(time_spent_seconds), 0)::INTEGER
  FROM module_progress
  WHERE user_id = p_user_id
    AND course_id = p_course_id
    AND deleted_at IS NULL;
$$ LANGUAGE SQL SECURITY DEFINER;

-- Update enrollment progress when module progress changes
CREATE OR REPLACE FUNCTION update_enrollment_progress()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE enrollments
  SET
    progress_percentage = get_course_progress(NEW.user_id, NEW.course_id),
    last_accessed_at = NEW.last_accessed_at,
    completed_at = CASE
      WHEN get_course_progress(NEW.user_id, NEW.course_id) = 100
      THEN COALESCE(completed_at, now())
      ELSE NULL
    END,
    status = CASE
      WHEN get_course_progress(NEW.user_id, NEW.course_id) = 100 THEN 'completed'::enrollment_status_enum
      ELSE 'active'::enrollment_status_enum
    END,
    updated_at = now()
  WHERE user_id = NEW.user_id
    AND course_id = NEW.course_id
    AND deleted_at IS NULL;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to update enrollment progress
CREATE TRIGGER module_progress_update_enrollment
AFTER INSERT OR UPDATE ON module_progress
FOR EACH ROW
EXECUTE FUNCTION update_enrollment_progress();

-- ============================================================================
-- End of Migration
-- ============================================================================
