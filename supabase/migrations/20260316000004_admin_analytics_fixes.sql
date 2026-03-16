-- ============================================================================
-- Migration: Admin Analytics Fixes & Missing Trends (Story 9.6)
-- Created: 2026-03-16
-- Description: 
-- 1. Fix course titles in course_analytics_snapshot_data
-- 2. Add dreyfus_advancement_trends for trend visualization
-- 3. Add certificate_issuance_trends for trend visualization
-- 4. Update refresh function to include new views
-- ============================================================================

-- 1. Update Course Analytics to include Title
DROP MATERIALIZED VIEW IF EXISTS course_analytics_snapshot_data CASCADE;

CREATE MATERIALIZED VIEW course_analytics_snapshot_data AS
SELECT
  c.id AS course_id,
  c.title AS course_title,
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
GROUP BY c.id, c.title;

CREATE UNIQUE INDEX idx_cas_course_id ON course_analytics_snapshot_data(course_id);

-- Recreate RLS wrapper view for course analytics
CREATE OR REPLACE VIEW course_analytics_snapshot AS
SELECT * FROM course_analytics_snapshot_data
WHERE 
  is_teacher() 
  OR is_admin();

GRANT SELECT ON course_analytics_snapshot TO authenticated;

-- 2. Materialized View: dreyfus_advancement_trends
-- Tracks stage advancements over time (e.g., from beginner to intermediate)
DROP MATERIALIZED VIEW IF EXISTS dreyfus_advancement_trends;

CREATE MATERIALIZED VIEW dreyfus_advancement_trends AS
WITH daily_advancements AS (
  SELECT 
    updated_at::date AS advancement_date,
    COUNT(*) AS count
  FROM dreyfus_progression
  WHERE updated_at != created_at -- Only count updates (advancements)
  GROUP BY updated_at::date
),
date_series AS (
  SELECT generate_series(
    (now() - INTERVAL '30 days')::date,
    now()::date,
    '1 day'::interval
  )::date AS period_date
)
SELECT 
  ds.period_date,
  COALESCE(da.count, 0)::INTEGER AS advancements
FROM date_series ds
LEFT JOIN daily_advancements da ON ds.period_date = da.advancement_date
ORDER BY ds.period_date;

CREATE UNIQUE INDEX idx_dat_period_date ON dreyfus_advancement_trends(period_date);
GRANT SELECT ON dreyfus_advancement_trends TO authenticated;

-- 3. Materialized View: certificate_issuance_trends
-- Tracks certificate issuance over the last 12 months
DROP MATERIALIZED VIEW IF EXISTS certificate_issuance_trends;

CREATE MATERIALIZED VIEW certificate_issuance_trends AS
WITH month_series AS (
  SELECT generate_series(
    date_trunc('month', now() - INTERVAL '11 months')::date,
    date_trunc('month', now())::date,
    '1 month'::interval
  )::date AS period_month
),
monthly_counts AS (
  SELECT 
    date_trunc('month', created_at)::date AS cert_month,
    COUNT(*) AS count
  FROM certificates
  WHERE deleted_at IS NULL
  GROUP BY 1
)
SELECT 
  ms.period_month,
  COALESCE(mc.count, 0)::INTEGER AS certificates_issued
FROM month_series ms
LEFT JOIN monthly_counts mc ON ms.period_month = mc.cert_month
ORDER BY ms.period_month;

CREATE UNIQUE INDEX idx_cit_period_month ON certificate_issuance_trends(period_month);
GRANT SELECT ON certificate_issuance_trends TO authenticated;

-- 4. RPC: refresh_analytics_now
-- Allows admins to trigger a refresh of all analytics snapshots
CREATE OR REPLACE FUNCTION refresh_analytics_now()
RETURNS JSON AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Only admins can refresh analytics';
  END IF;

  PERFORM refresh_analytics_snapshots();
  
  RETURN json_build_object(
    'success', true,
    'message', 'Analytics views refreshed successfully',
    'timestamp', now()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION refresh_analytics_now() TO authenticated;

-- 5. Update Refresh Function to include new views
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
  REFRESH MATERIALIZED VIEW CONCURRENTLY dreyfus_advancement_trends;
  REFRESH MATERIALIZED VIEW CONCURRENTLY certificate_issuance_trends;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Initial Refresh
SELECT refresh_analytics_snapshots();
