-- ============================================================================
-- Migration: Teacher Resource Download Analytics (Story 8.10)
-- Created: 2026-03-15
-- ============================================================================

-- ============================================================================
-- Enums
-- ============================================================================

DO $$ BEGIN
    CREATE TYPE download_resource_type_enum AS ENUM ('lesson_plan', 'lesson_resource');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ============================================================================
-- Table: resource_downloads
-- ============================================================================

CREATE TABLE IF NOT EXISTS resource_downloads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  resource_type download_resource_type_enum NOT NULL,
  resource_id UUID NOT NULL,
  downloaded_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

COMMENT ON TABLE resource_downloads IS 'Logs of teacher resource downloads for analytics';

-- Indexes
CREATE INDEX idx_resource_downloads_user ON resource_downloads(user_id);
CREATE INDEX idx_resource_downloads_resource ON resource_downloads(resource_id, resource_type);
CREATE INDEX idx_resource_downloads_at ON resource_downloads(downloaded_at DESC);

-- Enable RLS
ALTER TABLE resource_downloads ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can log their own downloads"
  ON resource_downloads FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can read all download logs"
  ON resource_downloads FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'admin'
        AND pr.deleted_at IS NULL
    )
  );

CREATE POLICY "Service role can manage all download logs"
  ON resource_downloads FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- View: lesson_plan_download_stats
-- ============================================================================

CREATE OR REPLACE VIEW lesson_plan_download_stats AS
SELECT 
  lp.id AS lesson_plan_id,
  lp.title AS lesson_plan_title,
  COUNT(rd.id) AS total_downloads,
  COUNT(DISTINCT rd.user_id) AS unique_downloaders,
  MAX(rd.downloaded_at) AS last_downloaded_date
FROM lesson_plans lp
LEFT JOIN resource_downloads rd ON (
  rd.resource_id = lp.id AND rd.resource_type = 'lesson_plan'
  OR 
  rd.resource_id IN (SELECT id FROM lesson_plan_resources WHERE lesson_plan_id = lp.id) AND rd.resource_type = 'lesson_resource'
)
WHERE lp.deleted_at IS NULL
GROUP BY lp.id, lp.title;

COMMENT ON VIEW lesson_plan_download_stats IS 'Aggregated download analytics per lesson plan';
