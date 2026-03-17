-- ============================================================================
-- Migration: Admin Analytics Final Fixes (Story 9.6)
-- Created: 2026-03-17
-- Description: 
-- 1. Fix RLS on real_time_aggregates for Admins/Professionals
-- 2. Ensure is_admin() is robust
-- 3. Fix potential empty metrics in platform_analytics_snapshot_data
-- ============================================================================

-- 1. Ensure is_admin() includes professional role (Double-checking)
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND (r.name = 'admin' OR r.name = 'professional')
      AND pr.deleted_at IS NULL
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- 2. Add Admin RLS Policy for real_time_aggregates
-- Required for Engagement Metrics (DAU, Heatmap, Peak Times)
DROP POLICY IF EXISTS rta_select_admin ON real_time_aggregates;
CREATE POLICY rta_select_admin ON real_time_aggregates
FOR SELECT
USING (is_admin());

-- 3. Update User Growth Trends to ensure it covers the last 90 days even without data
-- Using a recursive CTE for date generation is slightly more robust than generate_series in some versions
-- but generate_series is usually fine. Let's stick with it but ensure it's 90 days as per UI.
DROP MATERIALIZED VIEW IF EXISTS user_growth_trends CASCADE;
CREATE MATERIALIZED VIEW user_growth_trends AS
WITH date_series AS (
  SELECT generate_series(
    (now() - INTERVAL '90 days')::date,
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
GRANT SELECT ON user_growth_trends TO authenticated;

-- 4. Initial Refresh of All Analytics
SELECT refresh_analytics_snapshots();
