-- ============================================================================
-- Migration: Create Certificates Storage Bucket
-- Created: 2026-02-11
-- Story: 6.4 - Certificate Generation Engine (PDF)
-- ============================================================================

-- 1. Create Certificates Bucket (Private)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'certificates',
  'certificates',
  false,
  10485760, -- 10MB
  ARRAY['application/pdf']::text[]
)
ON CONFLICT (id) DO NOTHING;

-- 2. Storage RLS Policies
-- Users can only select their own certificates
-- Path format: certificates/{user_id}/{certificate_id}.pdf
CREATE POLICY "Users can only select their own certificates"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'certificates' AND
  auth.uid()::text = (string_to_array(name, '/'))[1]
);

-- Service role can manage all certificates
CREATE POLICY "Service role can manage all certificates"
ON storage.objects FOR ALL
USING (
  bucket_id = 'certificates' AND
  (auth.jwt() ->> 'role' = 'service_role')
);

-- ============================================================================
-- End of Migration
-- ============================================================================
