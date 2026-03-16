-- ============================================================================
-- Seeding: Mock Analytics Data for Admin Dashboard (Story 9.6)
-- Description: Populates tables with 90 days of history for visualization.
-- ============================================================================

-- 1. Create a helper for generating random dates in the last 90 days
-- Usage: random_date_90d()
CREATE OR REPLACE FUNCTION random_date_90d() 
RETURNS TIMESTAMP AS $$
BEGIN
  RETURN now() - (random() * 90 || ' days')::interval;
END;
$$ LANGUAGE plpgsql;

-- 2. Ensure we have some courses with different titles
UPDATE courses SET title = 'Introduction to AI Ethics' WHERE slug = 'ai-ethics' AND (title IS NULL OR title = '');
UPDATE courses SET title = 'Machine Learning for Everyone' WHERE slug = 'ml-basics' AND (title IS NULL OR title = '');
UPDATE courses SET title = 'Advanced Prompt Engineering' WHERE slug = 'prompt-eng' AND (title IS NULL OR title = '');

-- 3. Seed some mock registrations into profiles (if not enough exist)
-- Note: We'll just update existing profiles to have spread out created_at dates for the trend
WITH profile_updates AS (
  SELECT id, row_number() OVER () as rn
  FROM profiles
)
UPDATE profiles p
SET created_at = now() - (rn * 0.5 || ' days')::interval
FROM profile_updates pu
WHERE p.id = pu.id;

-- 4. Seed Enrollments and Progress
-- Spread enrollments over the last 60 days
WITH enrollment_updates AS (
  SELECT id, row_number() OVER () as rn
  FROM enrollments
)
UPDATE enrollments e
SET created_at = now() - (rn * 1 || ' days')::interval,
    status = CASE WHEN MOD(rn, 3) = 0 THEN 'completed' ELSE 'in_progress' END
FROM enrollment_updates eu
WHERE e.id = eu.id;

-- 5. Seed Real-Time Aggregates (Layer 1)
-- This is critical for engagement metrics
INSERT INTO real_time_aggregates (
  user_id, 
  course_id, 
  seconds_spent, 
  modules_completed, 
  current_progress_percentage, 
  last_activity_at
)
SELECT 
  e.user_id, 
  e.course_id, 
  (random() * 10000 + 3600)::INTEGER, -- 1-4 hours
  (random() * 5 + 1)::INTEGER,
  (random() * 100)::INTEGER,
  now() - (random() * 24 || ' hours')::interval -- Active in last 24h for DAU
FROM enrollments e
ON CONFLICT (user_id, course_id) DO UPDATE SET
  last_activity_at = EXCLUDED.last_activity_at,
  seconds_spent = EXCLUDED.seconds_spent;

-- 6. Seed Dreyfus Progression
-- Ensure we have a distribution across stages
WITH users_to_prog AS (
  SELECT DISTINCT user_id FROM enrollments
),
prog_updates AS (
  SELECT user_id, row_number() OVER () as rn
  FROM users_to_prog
)
INSERT INTO dreyfus_progression (user_id, current_stage, created_at, updated_at)
SELECT 
  user_id,
  (ARRAY['novice', 'beginner', 'intermediate', 'competent', 'proficient'])[MOD(rn, 5) + 1],
  now() - INTERVAL '4 months',
  now() - (rn * 2 || ' days')::interval -- Spread out advancements for the trend
FROM prog_updates
ON CONFLICT (user_id) DO UPDATE SET
  current_stage = EXCLUDED.current_stage,
  updated_at = EXCLUDED.updated_at;

-- 7. Seed Certificates
INSERT INTO certificates (user_id, course_id, certificate_number, created_at)
SELECT 
  user_id, 
  course_id, 
  'CERT-' || substr(md5(random()::text), 1, 8),
  now() - (random() * 300 || ' days')::interval -- Spread over last year
FROM enrollments
WHERE status = 'completed'
ON CONFLICT DO NOTHING;

-- 8. Final Refresh
SELECT refresh_analytics_snapshots();

-- Cleanup helper
DROP FUNCTION IF EXISTS random_date_90d();
