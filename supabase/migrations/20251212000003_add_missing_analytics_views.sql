-- ============================================================================
-- Migration: Add Missing Materialized Views for Analytics (Epic 9)
-- Created: 2025-12-12
-- Purpose: Create class_analytics_snapshot and platform_analytics_snapshot
-- ============================================================================

-- ============================================================================
-- LAYER 2: Materialized View - Class Analytics Snapshot (for teachers)
-- ============================================================================

CREATE MATERIALIZED VIEW class_analytics_snapshot AS
SELECT
  tc.id AS class_id,
  tc.teacher_id,
  COUNT(DISTINCT tcs.student_id) FILTER (WHERE tcs.deleted_at IS NULL) AS student_count,
  COUNT(DISTINCT e.course_id) FILTER (WHERE e.deleted_at IS NULL) AS total_courses_assigned,
  CASE
    WHEN COUNT(DISTINCT tcs.student_id) FILTER (WHERE tcs.deleted_at IS NULL) > 0
    THEN (
      COUNT(DISTINCT CASE
        WHEN e.status = 'completed' AND e.deleted_at IS NULL
        THEN e.user_id
      END)::NUMERIC /
      COUNT(DISTINCT tcs.student_id) FILTER (WHERE tcs.deleted_at IS NULL)::NUMERIC * 100
    )
    ELSE 0
  END AS average_completion_rate,
  COUNT(DISTINCT CASE
    WHEN (
      rta.current_progress_percentage < 50
      OR rta.last_activity_at < now() - INTERVAL '7 days'
    )
    THEN tcs.student_id
  END) AS students_at_risk,
  now() AS snapshot_date
FROM teacher_classes tc
LEFT JOIN teacher_class_students tcs ON tcs.class_id = tc.id
LEFT JOIN enrollments e ON e.user_id = tcs.student_id AND e.deleted_at IS NULL
LEFT JOIN real_time_aggregates rta ON rta.user_id = tcs.student_id
WHERE tc.deleted_at IS NULL
  AND tcs.deleted_at IS NULL
GROUP BY tc.id, tc.teacher_id;

-- Create unique index for concurrent refresh
CREATE UNIQUE INDEX idx_class_analytics_snapshot_class_id ON class_analytics_snapshot(class_id);

COMMENT ON MATERIALIZED VIEW class_analytics_snapshot IS 'Layer 2: Class analytics for teachers (5-min refresh)';

-- ============================================================================
-- LAYER 2: Materialized View - Platform Analytics Snapshot (for admins)
-- ============================================================================

CREATE MATERIALIZED VIEW platform_analytics_snapshot AS
SELECT
  now()::DATE AS snapshot_date,
  COUNT(DISTINCT p.id) FILTER (WHERE p.deleted_at IS NULL) AS total_users,
  COUNT(DISTINCT p.id) FILTER (
    WHERE EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = p.id
        AND r.name = 'student'
        AND pr.deleted_at IS NULL
    )
    AND p.deleted_at IS NULL
  ) AS total_students,
  COUNT(DISTINCT p.id) FILTER (
    WHERE EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = p.id
        AND r.name = 'teacher'
        AND pr.deleted_at IS NULL
    )
    AND p.deleted_at IS NULL
  ) AS total_teachers,
  COUNT(DISTINCT p.id) FILTER (
    WHERE EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = p.id
        AND r.name = 'parent'
        AND pr.deleted_at IS NULL
    )
    AND p.deleted_at IS NULL
  ) AS total_parents,
  COUNT(DISTINCT p.id) FILTER (
    WHERE EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = p.id
        AND r.name = 'professional'
        AND pr.deleted_at IS NULL
    )
    AND p.deleted_at IS NULL
  ) AS total_professionals,
  COUNT(DISTINCT rta.user_id) FILTER (
    WHERE rta.last_activity_at >= now() - INTERVAL '30 days'
  ) AS monthly_active_users,
  COUNT(DISTINCT c.id) FILTER (WHERE c.deleted_at IS NULL) AS total_courses,
  COUNT(DISTINCT e.id) FILTER (WHERE e.deleted_at IS NULL) AS total_enrollments,
  COUNT(DISTINCT cert.id) FILTER (WHERE cert.deleted_at IS NULL) AS total_certificates_issued,
  COALESCE(
    AVG(mp.time_spent_seconds) FILTER (WHERE mp.deleted_at IS NULL) / 3600.0,
    0
  ) AS average_engagement_hours
FROM profiles p
FULL OUTER JOIN courses c ON p.id IS NOT NULL
FULL OUTER JOIN enrollments e ON c.id = e.course_id
FULL OUTER JOIN real_time_aggregates rta ON e.user_id = rta.user_id
FULL OUTER JOIN module_progress mp ON e.user_id = mp.user_id
FULL OUTER JOIN certificates cert ON e.user_id = cert.user_id;

-- Create unique index for concurrent refresh
CREATE UNIQUE INDEX idx_platform_analytics_snapshot_date ON platform_analytics_snapshot(snapshot_date);

COMMENT ON MATERIALIZED VIEW platform_analytics_snapshot IS 'Layer 2: Platform-wide analytics for admins (5-min refresh)';

-- ============================================================================
-- End of Migration
-- ============================================================================
