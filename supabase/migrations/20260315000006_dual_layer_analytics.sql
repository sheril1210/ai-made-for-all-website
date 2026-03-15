-- ============================================================================
-- Migration: Dual-Layer Analytics Architecture (Story 9.1)
-- Created: 2026-03-15
-- Description: Real-time aggregates and materialized views for analytics.
-- ============================================================================

-- Enable pg_cron if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- ============================================================================
-- LAYER 1: Real-Time Analytics (≤20s latency for students)
-- ============================================================================

-- Drop existing trigger and function if they exist to avoid conflicts
DROP TRIGGER IF EXISTS trg_update_realtime_aggregates ON module_progress;
DROP FUNCTION IF EXISTS update_realtime_aggregates();

-- Table: real_time_aggregates
-- Using IF NOT EXISTS but ensuring columns match Story 9.1
CREATE TABLE IF NOT EXISTS real_time_aggregates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  module_id UUID REFERENCES modules(id) ON DELETE SET NULL,
  seconds_spent INTEGER DEFAULT 0,
  modules_completed INTEGER DEFAULT 0,
  assessments_passed INTEGER DEFAULT 0,
  current_progress_percentage INTEGER DEFAULT 0 CHECK (current_progress_percentage BETWEEN 0 AND 100),
  last_module_accessed UUID REFERENCES modules(id) ON DELETE SET NULL,
  last_activity_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE (user_id, course_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_rta_user_id ON real_time_aggregates(user_id);
CREATE INDEX IF NOT EXISTS idx_rta_last_activity ON real_time_aggregates(last_activity_at DESC);
CREATE INDEX IF NOT EXISTS idx_rta_user_course ON real_time_aggregates(user_id, course_id);

-- Trigger-Based Aggregation
CREATE OR REPLACE FUNCTION update_realtime_aggregates()
RETURNS TRIGGER AS $$
DECLARE
  v_course_id UUID;
BEGIN
  -- Get course_id if not present on NEW (though module_progress has it)
  IF NEW.course_id IS NOT NULL THEN
    v_course_id := NEW.course_id;
  ELSE
    SELECT course_id INTO v_course_id FROM modules WHERE id = NEW.module_id;
  END IF;

  INSERT INTO real_time_aggregates (
    user_id, course_id, module_id, seconds_spent, modules_completed,
    current_progress_percentage, last_module_accessed, last_activity_at
  )
  VALUES (
    NEW.user_id,
    v_course_id,
    NEW.module_id,
    COALESCE(NEW.time_spent_seconds, 0),
    CASE WHEN NEW.status = 'completed' THEN 1 ELSE 0 END,
    NEW.progress_percentage,
    NEW.module_id,
    now()
  )
  ON CONFLICT (user_id, course_id)
  DO UPDATE SET
    -- Robust update: only add the delta if it was an update, otherwise add the new value
    seconds_spent = real_time_aggregates.seconds_spent + 
      (COALESCE(NEW.time_spent_seconds, 0) - CASE WHEN TG_OP = 'UPDATE' THEN COALESCE(OLD.time_spent_seconds, 0) ELSE 0 END),
    
    -- Modules completed increment: only if status changed to 'completed'
    modules_completed = real_time_aggregates.modules_completed + 
      (CASE WHEN NEW.status = 'completed' AND (TG_OP = 'INSERT' OR OLD.status != 'completed') THEN 1 
            WHEN TG_OP = 'UPDATE' AND NEW.status != 'completed' AND OLD.status = 'completed' THEN -1
            ELSE 0 END),
            
    current_progress_percentage = GREATEST(real_time_aggregates.current_progress_percentage, NEW.progress_percentage),
    last_module_accessed = NEW.module_id,
    last_activity_at = now(),
    updated_at = now();
    
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_update_realtime_aggregates
AFTER INSERT OR UPDATE ON module_progress
FOR EACH ROW
EXECUTE FUNCTION update_realtime_aggregates();

-- Update assessments_passed in real_time_aggregates when an assessment is passed
DROP TRIGGER IF EXISTS trg_update_rta_assessments ON student_assessment_attempts;
DROP FUNCTION IF EXISTS update_rta_assessments_passed();

CREATE OR REPLACE FUNCTION update_rta_assessments_passed()
RETURNS TRIGGER AS $$
DECLARE
  v_course_id UUID;
BEGIN
  -- Get course_id from the module associated with the assessment
  SELECT m.course_id INTO v_course_id
  FROM assessments a
  JOIN modules m ON m.id = a.module_id
  WHERE a.id = NEW.assessment_id;

  -- Only increment if passing status changed to TRUE
  IF (TG_OP = 'INSERT' AND NEW.passed = TRUE) OR (TG_OP = 'UPDATE' AND NEW.passed = TRUE AND (OLD.passed IS NULL OR OLD.passed = FALSE)) THEN
    INSERT INTO real_time_aggregates (user_id, course_id, assessments_passed, last_activity_at)
    VALUES (NEW.user_id, v_course_id, 1, now())
    ON CONFLICT (user_id, course_id)
    DO UPDATE SET 
      assessments_passed = real_time_aggregates.assessments_passed + 1,
      last_activity_at = now(),
      updated_at = now();
  -- Handle decrement if (unlikely) a passed attempt is marked as failed or deleted
  ELSIF (TG_OP = 'UPDATE' AND NEW.passed = FALSE AND OLD.passed = TRUE) THEN
    UPDATE real_time_aggregates 
    SET assessments_passed = GREATEST(0, assessments_passed - 1),
        last_activity_at = now(),
        updated_at = now()
    WHERE user_id = NEW.user_id AND course_id = v_course_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_update_rta_assessments
AFTER INSERT OR UPDATE ON student_assessment_attempts
FOR EACH ROW
EXECUTE FUNCTION update_rta_assessments_passed();

-- RLS Policies (Layer 1)
ALTER TABLE real_time_aggregates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS rta_select_self ON real_time_aggregates;
CREATE POLICY rta_select_self ON real_time_aggregates
FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS rta_select_parent ON real_time_aggregates;
CREATE POLICY rta_select_parent ON real_time_aggregates
FOR SELECT
USING (is_parent_of(auth.uid(), user_id));

DROP POLICY IF EXISTS rta_select_teacher ON real_time_aggregates;
CREATE POLICY rta_select_teacher ON real_time_aggregates
FOR SELECT
USING (is_teacher());

DROP POLICY IF EXISTS rta_all_service_role ON real_time_aggregates;
CREATE POLICY rta_all_service_role ON real_time_aggregates
FOR ALL
USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- LAYER 2: Materialized Views (5-minute refresh for teachers/admins)
-- ============================================================================

-- Drop existing wrapper views FIRST
DROP VIEW IF EXISTS user_analytics_snapshot;
DROP VIEW IF EXISTS course_analytics_snapshot;
DROP VIEW IF EXISTS class_analytics_snapshot;
DROP VIEW IF EXISTS platform_analytics_snapshot;

-- Drop underlying Materialized Views
DROP MATERIALIZED VIEW IF EXISTS user_analytics_snapshot_data;
DROP MATERIALIZED VIEW IF EXISTS user_analytics_snapshot;
DROP MATERIALIZED VIEW IF EXISTS course_analytics_snapshot_data;
DROP MATERIALIZED VIEW IF EXISTS course_analytics_snapshot;
DROP MATERIALIZED VIEW IF EXISTS class_analytics_snapshot_data;
DROP MATERIALIZED VIEW IF EXISTS class_analytics_snapshot;
DROP MATERIALIZED VIEW IF EXISTS platform_analytics_snapshot_data;
DROP MATERIALIZED VIEW IF EXISTS platform_analytics_snapshot;

-- Table: user_analytics_snapshot_data
CREATE MATERIALIZED VIEW user_analytics_snapshot_data AS
SELECT
  p.id AS user_id,
  COUNT(DISTINCT e.id) FILTER (WHERE e.deleted_at IS NULL) AS total_courses_enrolled,
  COUNT(DISTINCT e.id) FILTER (WHERE e.status = 'completed' AND e.deleted_at IS NULL) AS total_courses_completed,
  COALESCE(SUM(rta.modules_completed), 0)::INTEGER AS total_modules_completed,
  COUNT(DISTINCT saa.id) FILTER (WHERE saa.deleted_at IS NULL) AS total_assessments_taken,
  COALESCE(SUM(rta.assessments_passed), 0)::INTEGER AS total_assessments_passed,
  COALESCE(AVG(saa.score) FILTER (WHERE saa.status = 'graded' AND saa.deleted_at IS NULL), 0)::INTEGER AS average_assessment_score,
  COALESCE(SUM(rta.seconds_spent) / 3600, 0)::INTEGER AS total_learning_hours,
  COUNT(DISTINCT cert.id) FILTER (WHERE cert.deleted_at IS NULL) AS total_certificates_earned,
  COALESCE((SELECT current_stage::TEXT FROM dreyfus_progression WHERE user_id = p.id ORDER BY updated_at DESC LIMIT 1), 'beginner') AS current_dreyfus_stage,
  MAX(rta.last_activity_at) AS last_activity_date,
  now() AS snapshot_date
FROM profiles p
LEFT JOIN enrollments e ON e.user_id = p.id
LEFT JOIN real_time_aggregates rta ON rta.user_id = p.id
LEFT JOIN student_assessment_attempts saa ON saa.user_id = p.id
LEFT JOIN certificates cert ON cert.user_id = p.id
WHERE p.deleted_at IS NULL
GROUP BY p.id;

CREATE UNIQUE INDEX idx_uas_user_id ON user_analytics_snapshot_data(user_id);

-- Table: course_analytics_snapshot_data
CREATE MATERIALIZED VIEW course_analytics_snapshot_data AS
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
  COALESCE(AVG(rta.seconds_spent) FILTER (WHERE rta.modules_completed = (SELECT count(*) FROM modules WHERE course_id = c.id)) / 3600, 0)::INTEGER AS average_time_to_complete_hours,
  COALESCE((
    SELECT AVG(saa.score) 
    FROM assessments a 
    JOIN student_assessment_attempts saa ON saa.assessment_id = a.id 
    JOIN modules m ON m.id = a.module_id
    WHERE m.course_id = c.id AND saa.passed = TRUE AND saa.deleted_at IS NULL
  ), 0)::INTEGER AS average_assessment_score,
  COUNT(DISTINCT cert.id) FILTER (WHERE cert.deleted_at IS NULL) AS total_certificates_issued,
  now() AS snapshot_date
FROM courses c
LEFT JOIN enrollments e ON e.course_id = c.id
LEFT JOIN real_time_aggregates rta ON rta.course_id = c.id AND rta.user_id = e.user_id
LEFT JOIN certificates cert ON cert.course_id = c.id
WHERE c.deleted_at IS NULL
GROUP BY c.id;

CREATE UNIQUE INDEX idx_cas_course_id ON course_analytics_snapshot_data(course_id);

-- Table: class_analytics_snapshot_data
CREATE MATERIALIZED VIEW class_analytics_snapshot_data AS
SELECT
  tc.teacher_id,
  tc.id AS class_id,
  COUNT(DISTINCT tcs.student_id) FILTER (WHERE tcs.deleted_at IS NULL) AS student_count,
  COUNT(DISTINCT tsc.course_id) FILTER (WHERE tsc.deleted_at IS NULL) AS total_courses_assigned,
  COALESCE(AVG(rta.current_progress_percentage), 0)::NUMERIC AS average_completion_rate,
  COUNT(DISTINCT tcs.student_id) FILTER (
    WHERE tcs.deleted_at IS NULL AND (
      COALESCE(rta.current_progress_percentage, 0) < 50 OR 
      rta.last_activity_at < now() - INTERVAL '7 days' OR
      rta.last_activity_at IS NULL
    )
  ) AS students_at_risk,
  now() AS snapshot_date
FROM teacher_classes tc
LEFT JOIN teacher_class_students tcs ON tcs.class_id = tc.id
LEFT JOIN teacher_shared_courses tsc ON tsc.class_id = tc.id
LEFT JOIN real_time_aggregates rta ON rta.user_id = tcs.student_id AND rta.course_id = tsc.course_id
WHERE tc.deleted_at IS NULL
GROUP BY tc.teacher_id, tc.id;

CREATE UNIQUE INDEX idx_clnas_class_id ON class_analytics_snapshot_data(class_id);

-- Table: platform_analytics_snapshot_data
CREATE MATERIALIZED VIEW platform_analytics_snapshot_data AS
SELECT
  now() AS snapshot_date,
  (SELECT COUNT(*) FROM profiles WHERE deleted_at IS NULL) AS total_users,
  (SELECT COUNT(*) FROM profile_roles pr JOIN roles r ON r.id = pr.role_id WHERE r.name = 'student' AND pr.deleted_at IS NULL) AS total_students,
  (SELECT COUNT(*) FROM profile_roles pr JOIN roles r ON r.id = pr.role_id WHERE r.name = 'teacher' AND pr.deleted_at IS NULL) AS total_teachers,
  (SELECT COUNT(*) FROM profile_roles pr JOIN roles r ON r.id = pr.role_id WHERE r.name = 'parent' AND pr.deleted_at IS NULL) AS total_parents,
  (SELECT COUNT(*) FROM profile_roles pr JOIN roles r ON r.id = pr.role_id WHERE r.name = 'professional' AND pr.deleted_at IS NULL) AS total_professionals,
  (SELECT COUNT(DISTINCT user_id) FROM real_time_aggregates WHERE last_activity_at > now() - INTERVAL '30 days') AS monthly_active_users,
  (SELECT COUNT(*) FROM courses WHERE deleted_at IS NULL) AS total_courses,
  (SELECT COUNT(*) FROM enrollments WHERE deleted_at IS NULL) AS total_enrollments,
  (SELECT COUNT(*) FROM certificates WHERE deleted_at IS NULL) AS total_certificates_issued,
  (SELECT COALESCE(AVG(seconds_spent) / 3600, 0) FROM real_time_aggregates) AS average_engagement_hours;

CREATE UNIQUE INDEX idx_pas_snapshot_date ON platform_analytics_snapshot_data(snapshot_date);

-- ============================================================================
-- RLS Wrapper Views (Layer 2)
-- Since Materialized Views don't support RLS directly, we use views as wrappers.
-- ============================================================================

-- View: user_analytics_snapshot (with RLS)
CREATE OR REPLACE VIEW user_analytics_snapshot AS
SELECT * FROM user_analytics_snapshot_data
WHERE 
  auth.uid() = user_id -- Own snapshot
  OR is_parent_of(auth.uid(), user_id) -- Child snapshot
  OR is_teacher() -- Teachers can see all student snapshots (per Epic 8/9 requirements)
  OR is_admin(); -- Admins can see all

-- View: course_analytics_snapshot (with RLS)
CREATE OR REPLACE VIEW course_analytics_snapshot AS
SELECT * FROM course_analytics_snapshot_data
WHERE 
  is_teacher() -- Teachers see course stats
  OR is_admin(); -- Admins see course stats

-- View: class_analytics_snapshot (with RLS)
CREATE OR REPLACE VIEW class_analytics_snapshot AS
SELECT * FROM class_analytics_snapshot_data
WHERE 
  auth.uid() = teacher_id -- Own classes
  OR is_admin(); -- Admins see all

-- View: platform_analytics_snapshot (with RLS)
CREATE OR REPLACE VIEW platform_analytics_snapshot AS
SELECT * FROM platform_analytics_snapshot_data
WHERE is_admin(); -- Only admins

-- Grants
GRANT SELECT ON user_analytics_snapshot TO authenticated;
GRANT SELECT ON course_analytics_snapshot TO authenticated;
GRANT SELECT ON class_analytics_snapshot TO authenticated;
GRANT SELECT ON platform_analytics_snapshot TO authenticated;

-- ============================================================================
-- Refresh Job (pg_cron)
-- ============================================================================

-- Function to refresh all snapshots
CREATE OR REPLACE FUNCTION refresh_analytics_snapshots()
RETURNS VOID AS $$
BEGIN
  -- Refresh all concurrently (index exists for all)
  REFRESH MATERIALIZED VIEW CONCURRENTLY user_analytics_snapshot_data;
  REFRESH MATERIALIZED VIEW CONCURRENTLY course_analytics_snapshot_data;
  REFRESH MATERIALIZED VIEW CONCURRENTLY class_analytics_snapshot_data;
  REFRESH MATERIALIZED VIEW CONCURRENTLY platform_analytics_snapshot_data;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Schedule the refresh every 5 minutes
-- First, unschedule if exists to avoid duplicates
SELECT cron.unschedule('refresh-analytics-snapshots') FROM cron.job WHERE jobname = 'refresh-analytics-snapshots';

SELECT cron.schedule(
  'refresh-analytics-snapshots',
  '*/5 * * * *',
  'SELECT refresh_analytics_snapshots();'
);
