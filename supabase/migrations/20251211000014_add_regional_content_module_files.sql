-- ============================================================================
-- Migration: Regional Content and Module Files Tables
-- Created: 2025-12-11
-- Stories: 3.5 (Content Upload), 3.9 (Regional Content)
-- ============================================================================

-- ============================================================================
-- Enums
-- ============================================================================

-- Create enum only if it doesn't exist (idempotent)
DO $$ BEGIN
  CREATE TYPE regional_content_type_enum AS ENUM (
    'case_study',
    'real_world_example',
    'cultural_context'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;;

-- Create enum only if it doesn't exist (idempotent)
DO $$ BEGIN
  CREATE TYPE region_enum AS ENUM ('UAE', 'India', 'Global');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ============================================================================
-- Table: regional_content (Regional examples and case studies)
-- ============================================================================

CREATE TABLE IF NOT EXISTS regional_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  region region_enum NOT NULL,
  content_type regional_content_type_enum NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  sequence INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL,
  UNIQUE (module_id, region, sequence)
);

COMMENT ON TABLE regional_content IS 'Regional examples and case studies for culturally relevant learning (UAE, India, Global)';
COMMENT ON COLUMN regional_content.region IS 'Target region: UAE, India, or Global';
COMMENT ON COLUMN regional_content.content_type IS 'Type of regional content: case_study, real_world_example, cultural_context';
COMMENT ON COLUMN regional_content.sequence IS 'Display order within region for this module';

-- Indexes
CREATE INDEX IF NOT EXISTS idx_regional_content_module_id ON regional_content(module_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_regional_content_region ON regional_content(region) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_regional_content_sequence ON regional_content(module_id, region, sequence) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE regional_content ENABLE ROW LEVEL SECURITY;

-- RLS Policies (drop if exists to make idempotent)
DROP POLICY IF EXISTS "Anyone can read regional content for published courses" ON regional_content;
CREATE POLICY "Anyone can read regional content for published courses"
  ON regional_content FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM modules m
      JOIN courses c ON c.id = m.course_id
      WHERE m.id = regional_content.module_id
        AND c.status = 'published'
        AND c.deleted_at IS NULL
        AND m.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

DROP POLICY IF EXISTS "Admins can manage regional content" ON regional_content;
CREATE POLICY "Admins can manage regional content"
  ON regional_content FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'admin'
        AND pr.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "Service role can manage regional content" ON regional_content;
CREATE POLICY "Service role can manage regional content"
  ON regional_content FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
DROP TRIGGER IF EXISTS regional_content_updated_at ON regional_content;
CREATE TRIGGER regional_content_updated_at
BEFORE UPDATE ON regional_content
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Table: module_files (Supplementary documents for modules)
-- ============================================================================

CREATE TABLE IF NOT EXISTS module_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER NOT NULL, -- bytes
  file_type TEXT NOT NULL, -- MIME type
  display_order INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE module_files IS 'Supplementary documents (PDFs, docs) for course modules';
COMMENT ON COLUMN module_files.file_url IS 'Supabase Storage URL (course-documents bucket)';
COMMENT ON COLUMN module_files.file_size IS 'File size in bytes';
COMMENT ON COLUMN module_files.file_type IS 'MIME type (e.g., application/pdf, application/msword)';

-- Indexes
CREATE INDEX IF NOT EXISTS idx_module_files_module_id ON module_files(module_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_module_files_display_order ON module_files(module_id, display_order) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE module_files ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS "Enrolled users can read module files" ON module_files;
CREATE POLICY "Enrolled users can read module files"
  ON module_files FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM modules m
      JOIN courses c ON c.id = m.course_id
      JOIN enrollments e ON e.course_id = c.id
      WHERE m.id = module_files.module_id
        AND e.user_id = auth.uid()
        AND e.deleted_at IS NULL
        AND c.deleted_at IS NULL
        AND m.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

DROP POLICY IF EXISTS "Admins can manage module files" ON module_files;
CREATE POLICY "Admins can manage module files"
  ON module_files FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'admin'
        AND pr.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "Service role can manage module files" ON module_files;
CREATE POLICY "Service role can manage module files"
  ON module_files FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
DROP TRIGGER IF EXISTS module_files_updated_at ON module_files;
CREATE TRIGGER module_files_updated_at
BEFORE UPDATE ON module_files
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Helper Functions for Regional Content
-- ============================================================================

-- Get regional content for a module based on user's region preference
CREATE OR REPLACE FUNCTION get_regional_content_for_user(
  p_module_id UUID,
  p_user_region TEXT DEFAULT 'Global'
)
RETURNS TABLE (
  id UUID,
  region region_enum,
  content_type regional_content_type_enum,
  title TEXT,
  content TEXT,
  sequence INTEGER
) AS $$
BEGIN
  -- Return user's regional content first, then global content
  RETURN QUERY
  SELECT
    rc.id,
    rc.region,
    rc.content_type,
    rc.title,
    rc.content,
    rc.sequence
  FROM regional_content rc
  WHERE rc.module_id = p_module_id
    AND rc.deleted_at IS NULL
    AND (
      rc.region::TEXT = p_user_region
      OR rc.region = 'Global'
    )
  ORDER BY
    CASE
      WHEN rc.region::TEXT = p_user_region THEN 1
      WHEN rc.region = 'Global' THEN 2
      ELSE 3
    END,
    rc.sequence;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION get_regional_content_for_user IS 'Returns regional content prioritized by user region, then global';

-- ============================================================================
-- Supabase Storage Buckets Configuration (Manual Setup Required)
-- ============================================================================

-- Note: Storage buckets must be created manually in Supabase Dashboard or via SQL
-- Required buckets:
-- 1. course-thumbnails (public) - Course thumbnail images
-- 2. course-videos (private) - Module video content
-- 3. course-documents (private) - Supplementary PDFs and documents
-- 4. module-images (public) - Module inline images

-- Example RLS policies for storage buckets (to be applied in Supabase Dashboard):
--
-- course-thumbnails (public):
--   - SELECT: Anyone
--   - INSERT/UPDATE/DELETE: Admins only
--
-- course-videos (private):
--   - SELECT: Enrolled users + Admins
--   - INSERT/UPDATE/DELETE: Admins only
--
-- course-documents (private):
--   - SELECT: Enrolled users + Admins
--   - INSERT/UPDATE/DELETE: Admins only
--
-- module-images (public):
--   - SELECT: Anyone
--   - INSERT/UPDATE/DELETE: Admins only

-- ============================================================================
-- End of Migration
-- ============================================================================
