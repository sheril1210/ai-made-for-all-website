-- ============================================================================
-- Migration: Admin Analytics Trends & Distribution Views (Story 9.6)
-- Created: 2026-03-16
-- Description: Materialized views for user growth trends and Dreyfus distribution.
-- ============================================================================

-- 1. Materialized View: user_growth_trends
-- Tracks daily registrations by role for the last 90+ days
DROP MATERIALIZED VIEW IF EXISTS user_growth_trends;
CREATE MATERIALIZED VIEW user_growth_trends AS
WITH date_series AS (
  SELECT generate_series(
    (now() - INTERVAL '365 days')::date,
    now()::date,
    '1 day'::interval
  )::date AS period_date
),
role_counts AS (
  SELECT 
    p.created_at::date AS reg_date,
    r.name AS role_name,
    COUNT(*) AS count
  FROM profiles p
  JOIN profile_roles pr ON p.id = pr.user_id
  JOIN roles r ON pr.role_id = r.id
  WHERE p.deleted_at IS NULL AND pr.deleted_at IS NULL
  GROUP BY p.created_at::date, r.name
)
SELECT 
  ds.period_date,
  COALESCE(SUM(rc.count) FILTER (WHERE rc.role_name = 'student'), 0)::INTEGER AS student_registrations,
  COALESCE(SUM(rc.count) FILTER (WHERE rc.role_name = 'teacher'), 0)::INTEGER AS teacher_registrations,
  COALESCE(SUM(rc.count) FILTER (WHERE rc.role_name = 'parent'), 0)::INTEGER AS parent_registrations,
  COALESCE(SUM(rc.count) FILTER (WHERE rc.role_name = 'professional'), 0)::INTEGER AS professional_registrations,
  COALESCE(SUM(rc.count), 0)::INTEGER AS total_registrations
FROM date_series ds
LEFT JOIN role_counts rc ON ds.period_date = rc.reg_date
GROUP BY ds.period_date
ORDER BY ds.period_date;

CREATE UNIQUE INDEX idx_ugt_period_date ON user_growth_trends(period_date);

-- 2. Materialized View: dreyfus_distribution
-- Snapshot of current user distribution across Dreyfus stages
DROP MATERIALIZED VIEW IF EXISTS dreyfus_distribution;
CREATE MATERIALIZED VIEW dreyfus_distribution AS
WITH total_active_users AS (
  SELECT COUNT(DISTINCT user_id) as total FROM dreyfus_progression
)
SELECT 
  current_stage::TEXT AS stage_name,
  COUNT(*) AS user_count,
  ROUND((COUNT(*)::NUMERIC / (SELECT total FROM total_active_users)::NUMERIC) * 100, 1) AS percentage
FROM dreyfus_progression
GROUP BY current_stage;

CREATE UNIQUE INDEX idx_dd_stage_name ON dreyfus_distribution(stage_name);

-- 3. Update Refresh Function
CREATE OR REPLACE FUNCTION refresh_analytics_snapshots()
RETURNS VOID AS $$
BEGIN
  -- Refresh all concurrently
  REFRESH MATERIALIZED VIEW CONCURRENTLY user_analytics_snapshot_data;
  REFRESH MATERIALIZED VIEW CONCURRENTLY course_analytics_snapshot_data;
  REFRESH MATERIALIZED VIEW CONCURRENTLY class_analytics_snapshot_data;
  REFRESH MATERIALIZED VIEW CONCURRENTLY platform_analytics_snapshot_data;
  REFRESH MATERIALIZED VIEW CONCURRENTLY user_growth_trends;
  REFRESH MATERIALIZED VIEW CONCURRENTLY dreyfus_distribution;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Initial Refresh
SELECT refresh_analytics_snapshots();

-- 5. Grants
GRANT SELECT ON user_growth_trends TO authenticated;
GRANT SELECT ON dreyfus_distribution TO authenticated;
