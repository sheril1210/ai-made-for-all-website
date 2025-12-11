-- ============================================================================
-- Migration: Multi-Role Analytics & Notification Tables (Epic 9)
-- Created: 2025-12-11
-- Story: 9.1 - Database Schema for Analytics (Dual-Layer Architecture)
-- Story: 9.8 - Notification System
-- ============================================================================

-- ============================================================================
-- Enums
-- ============================================================================

CREATE TYPE notification_type_enum AS ENUM (
  'assessment_result',
  'certificate_earned',
  'child_activity',
  'teacher_message',
  'system'
);

-- ============================================================================
-- LAYER 1: Real-Time Analytics (≤20s latency for students, UXR32 compliance)
-- ============================================================================

-- Table: real_time_aggregates (Trigger-based real-time data)
CREATE TABLE IF NOT EXISTS real_time_aggregates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  module_id UUID REFERENCES modules(id) ON DELETE SET NULL,
  seconds_spent INTEGER DEFAULT 0,
  modules_completed INTEGER DEFAULT 0,
  assessments_passed INTEGER DEFAULT 0,
  current_progress_percentage INTEGER DEFAULT 0 CHECK (current_progress_percentage BETWEEN 0 AND 100),
  last_module_accessed UUID,
  last_activity_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE (user_id, course_id)
  -- NO deleted_at - Operational data cleared via CASCADE
);

COMMENT ON TABLE real_time_aggregates IS 'Layer 1: Real-time analytics (trigger-based, ≤20s latency)';
COMMENT ON COLUMN real_time_aggregates.seconds_spent IS 'Total time spent in this course';
COMMENT ON COLUMN real_time_aggregates.last_module_accessed IS 'Most recent module ID for "Continue Learning"';

-- Indexes
CREATE INDEX idx_rta_user_id ON real_time_aggregates(user_id);
CREATE INDEX idx_rta_last_activity ON real_time_aggregates(last_activity_at DESC);
CREATE INDEX idx_rta_user_course ON real_time_aggregates(user_id, course_id);

-- Enable RLS
ALTER TABLE real_time_aggregates ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read their own aggregates"
  ON real_time_aggregates FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Parents can read linked children aggregates"
  ON real_time_aggregates FOR SELECT
  USING (is_parent_of(auth.uid(), user_id));

CREATE POLICY "Service role can manage aggregates"
  ON real_time_aggregates FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER real_time_aggregates_updated_at
BEFORE UPDATE ON real_time_aggregates
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger function: Auto-update real_time_aggregates on module_progress changes
CREATE OR REPLACE FUNCTION update_realtime_aggregates()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO real_time_aggregates (
    user_id,
    course_id,
    module_id,
    seconds_spent,
    modules_completed,
    current_progress_percentage,
    last_module_accessed,
    last_activity_at
  )
  VALUES (
    NEW.user_id,
    NEW.course_id,
    NEW.module_id,
    COALESCE(NEW.time_spent_seconds, 0),
    CASE WHEN NEW.status = 'completed' THEN 1 ELSE 0 END,
    NEW.progress_percentage,
    NEW.module_id,
    now()
  )
  ON CONFLICT (user_id, course_id)
  DO UPDATE SET
    seconds_spent = real_time_aggregates.seconds_spent + COALESCE(NEW.time_spent_seconds, 0) - COALESCE(OLD.time_spent_seconds, 0),
    modules_completed = real_time_aggregates.modules_completed +
      CASE WHEN NEW.status = 'completed' AND OLD.status != 'completed' THEN 1
           WHEN NEW.status != 'completed' AND OLD.status = 'completed' THEN -1
           ELSE 0 END,
    current_progress_percentage = GREATEST(real_time_aggregates.current_progress_percentage, NEW.progress_percentage),
    last_module_accessed = NEW.module_id,
    last_activity_at = now(),
    updated_at = now();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply trigger to module_progress
CREATE TRIGGER trg_update_realtime_aggregates
AFTER INSERT OR UPDATE ON module_progress
FOR EACH ROW
EXECUTE FUNCTION update_realtime_aggregates();

-- ============================================================================
-- LAYER 2: Materialized Views (5-minute refresh for teachers/admins)
-- ============================================================================

-- Note: Materialized views are created but need pg_cron or Edge Function for refresh
-- Refresh command: REFRESH MATERIALIZED VIEW CONCURRENTLY <view_name>;

-- Materialized View: user_analytics_snapshot
CREATE MATERIALIZED VIEW user_analytics_snapshot AS
SELECT
  p.id AS user_id,
  COUNT(DISTINCT e.course_id) FILTER (WHERE e.deleted_at IS NULL) AS total_courses_enrolled,
  COUNT(DISTINCT e.course_id) FILTER (WHERE e.status = 'completed' AND e.deleted_at IS NULL) AS total_courses_completed,
  COUNT(DISTINCT mp.module_id) FILTER (WHERE mp.status = 'completed' AND mp.deleted_at IS NULL) AS total_modules_completed,
  COUNT(DISTINCT saa.id) FILTER (WHERE saa.deleted_at IS NULL) AS total_assessments_taken,
  COUNT(DISTINCT saa.id) FILTER (WHERE saa.passed = TRUE AND saa.deleted_at IS NULL) AS total_assessments_passed,
  COALESCE(AVG(saa.score) FILTER (WHERE saa.passed = TRUE AND saa.deleted_at IS NULL), 0)::INTEGER AS average_assessment_score,
  COALESCE(SUM(mp.time_spent_seconds) FILTER (WHERE mp.deleted_at IS NULL) / 3600, 0)::INTEGER AS total_learning_hours,
  COUNT(DISTINCT c.id) FILTER (WHERE c.deleted_at IS NULL) AS total_certificates_earned,
  COALESCE(dp.current_stage::TEXT, 'beginner') AS current_dreyfus_stage,
  MAX(mp.last_accessed_at) AS last_activity_date,
  now() AS snapshot_date
FROM profiles p
LEFT JOIN enrollments e ON e.user_id = p.id
LEFT JOIN module_progress mp ON mp.user_id = p.id
LEFT JOIN student_assessment_attempts saa ON saa.user_id = p.id
LEFT JOIN certificates c ON c.user_id = p.id
LEFT JOIN dreyfus_progression dp ON dp.user_id = p.id
WHERE p.deleted_at IS NULL
GROUP BY p.id, dp.current_stage;

-- Create unique index for concurrent refresh
CREATE UNIQUE INDEX idx_user_analytics_snapshot_user_id ON user_analytics_snapshot(user_id);

COMMENT ON MATERIALIZED VIEW user_analytics_snapshot IS 'Layer 2: User analytics (5-min refresh)';

-- Materialized View: course_analytics_snapshot
CREATE MATERIALIZED VIEW course_analytics_snapshot AS
SELECT
  c.id AS course_id,
  COUNT(DISTINCT e.user_id) FILTER (WHERE e.deleted_at IS NULL) AS total_enrollments,
  COUNT(DISTINCT e.user_id) FILTER (WHERE e.status = 'completed' AND e.deleted_at IS NULL) AS total_completions,
  CASE
    WHEN COUNT(DISTINCT e.user_id) FILTER (WHERE e.deleted_at IS NULL) > 0
    THEN (COUNT(DISTINCT e.user_id) FILTER (WHERE e.status = 'completed' AND e.deleted_at IS NULL)::NUMERIC /
          COUNT(DISTINCT e.user_id) FILTER (WHERE e.deleted_at IS NULL)::NUMERIC * 100)
    ELSE 0
  END AS completion_rate,
  COALESCE(AVG(mp.time_spent_seconds) FILTER (WHERE e.status = 'completed' AND mp.deleted_at IS NULL) / 3600, 0)::INTEGER AS average_time_to_complete_hours,
  COALESCE(AVG(saa.score) FILTER (WHERE saa.passed = TRUE AND saa.deleted_at IS NULL), 0)::INTEGER AS average_assessment_score,
  COUNT(DISTINCT cert.id) FILTER (WHERE cert.deleted_at IS NULL) AS total_certificates_issued,
  now() AS snapshot_date
FROM courses c
LEFT JOIN enrollments e ON e.course_id = c.id
LEFT JOIN module_progress mp ON mp.course_id = c.id AND mp.user_id = e.user_id
LEFT JOIN modules m ON m.course_id = c.id
LEFT JOIN assessments a ON a.module_id = m.id
LEFT JOIN student_assessment_attempts saa ON saa.assessment_id = a.id
LEFT JOIN certificates cert ON cert.course_id = c.id
WHERE c.deleted_at IS NULL
GROUP BY c.id;

-- Create unique index for concurrent refresh
CREATE UNIQUE INDEX idx_course_analytics_snapshot_course_id ON course_analytics_snapshot(course_id);

COMMENT ON MATERIALIZED VIEW course_analytics_snapshot IS 'Layer 2: Course analytics (5-min refresh)';

-- ============================================================================
-- Notification System
-- ============================================================================

-- Table: notifications
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  notification_type notification_type_enum NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  link_url TEXT,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE notifications IS 'User notifications for assessments, certificates, child activity, etc.';

-- Indexes
CREATE INDEX idx_notifications_user_id ON notifications(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_notifications_unread ON notifications(user_id, read_at) WHERE read_at IS NULL AND deleted_at IS NULL;
CREATE INDEX idx_notifications_type ON notifications(notification_type) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read their own notifications"
  ON notifications FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Users can update their own notifications (mark read)"
  ON notifications FOR UPDATE
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Service role can manage all notifications"
  ON notifications FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Table: notification_preferences
CREATE TABLE IF NOT EXISTS notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  email_enabled BOOLEAN DEFAULT TRUE,
  push_enabled BOOLEAN DEFAULT FALSE,
  assessment_results BOOLEAN DEFAULT TRUE,
  certificate_earned BOOLEAN DEFAULT TRUE,
  child_activity BOOLEAN DEFAULT TRUE,
  teacher_messages BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

COMMENT ON TABLE notification_preferences IS 'User notification preferences and settings';

-- Enable RLS
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read their own preferences"
  ON notification_preferences FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own preferences"
  ON notification_preferences FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage all preferences"
  ON notification_preferences FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER notification_preferences_updated_at
BEFORE UPDATE ON notification_preferences
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Helper Functions
-- ============================================================================

-- Get unread notification count
CREATE OR REPLACE FUNCTION get_unread_notification_count(p_user_id UUID)
RETURNS INTEGER AS $$
  SELECT COUNT(*)::INTEGER
  FROM notifications
  WHERE user_id = p_user_id
    AND read_at IS NULL
    AND deleted_at IS NULL;
$$ LANGUAGE SQL SECURITY DEFINER;

-- Mark all notifications as read
CREATE OR REPLACE FUNCTION mark_all_notifications_read(p_user_id UUID)
RETURNS VOID AS $$
  UPDATE notifications
  SET read_at = now()
  WHERE user_id = p_user_id
    AND read_at IS NULL
    AND deleted_at IS NULL;
$$ LANGUAGE SQL SECURITY DEFINER;

-- ============================================================================
-- NOTE: Materialized View Refresh
-- ============================================================================

-- Option 1: Use pg_cron extension (requires Supabase pg_cron extension)
-- SELECT cron.schedule(
--   'refresh-analytics-snapshots',
--   '*/5 * * * *',
--   $$
--     REFRESH MATERIALIZED VIEW CONCURRENTLY user_analytics_snapshot;
--     REFRESH MATERIALIZED VIEW CONCURRENTLY course_analytics_snapshot;
--   $$
-- );

-- Option 2: Use Supabase Edge Function with scheduled invocation
-- Create Edge Function that runs:
--   await supabase.rpc('refresh_materialized_views')

-- Helper function for manual refresh (callable from Edge Function)
CREATE OR REPLACE FUNCTION refresh_materialized_views()
RETURNS VOID AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY user_analytics_snapshot;
  REFRESH MATERIALIZED VIEW CONCURRENTLY course_analytics_snapshot;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- End of Migration
-- ============================================================================
