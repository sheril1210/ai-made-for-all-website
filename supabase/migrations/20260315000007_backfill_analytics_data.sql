-- ============================================================================
-- Migration: Backfill Analytics Data (Story 9.1 Addendum)
-- Created: 2026-03-15
-- Description: Backfills real_time_aggregates table from existing data
--              and performs an initial refresh of materialized views.
-- ============================================================================

-- 1. Backfill real_time_aggregates from module_progress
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
SELECT 
  user_id, 
  course_id, 
  MAX(module_id::text)::uuid, -- Cast to text then back to uuid for aggregation
  SUM(COALESCE(time_spent_seconds, 0)), 
  COUNT(*) FILTER (WHERE status = 'completed'),
  MAX(progress_percentage),
  (
    SELECT module_id 
    FROM module_progress mp2 
    WHERE mp2.user_id = mp.user_id 
      AND mp2.course_id = mp.course_id 
      AND mp2.deleted_at IS NULL
    ORDER BY last_accessed_at DESC 
    LIMIT 1
  ),
  MAX(last_accessed_at)
FROM module_progress mp
WHERE deleted_at IS NULL
GROUP BY user_id, course_id
ON CONFLICT (user_id, course_id) DO UPDATE SET
  seconds_spent = EXCLUDED.seconds_spent,
  modules_completed = EXCLUDED.modules_completed,
  current_progress_percentage = EXCLUDED.current_progress_percentage,
  last_module_accessed = EXCLUDED.last_module_accessed,
  last_activity_at = EXCLUDED.last_activity_at,
  updated_at = now();

-- 2. Backfill assessments_passed from student_assessment_attempts
WITH assessment_counts AS (
  SELECT 
    saa.user_id, 
    m.course_id, 
    COUNT(*) AS passed_count
  FROM student_assessment_attempts saa
  JOIN assessments a ON a.id = saa.assessment_id
  JOIN modules m ON m.id = a.module_id
  WHERE saa.passed = TRUE 
    AND saa.deleted_at IS NULL
  GROUP BY saa.user_id, m.course_id
)
UPDATE real_time_aggregates rta
SET assessments_passed = ac.passed_count,
    updated_at = now()
FROM assessment_counts ac
WHERE rta.user_id = ac.user_id 
  AND rta.course_id = ac.course_id;

-- 3. Initial refresh of materialized views to reflect backfilled data
-- We use the underlying sync view refresh to avoid waiting for the next cron cycle
SELECT refresh_analytics_snapshots();

-- 4. Log the backfill action for audit
COMMENT ON TABLE real_time_aggregates IS 'Layer 1: Real-time analytics (Backfilled on 2026-03-15)';
