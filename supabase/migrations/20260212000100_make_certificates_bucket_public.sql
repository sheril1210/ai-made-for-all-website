-- ============================================================================
-- Migration: Make Certificates Bucket Public
-- Created: 2026-02-12
-- Story: 6.4, 6.8 - Certificate Download & Public Verification
-- ============================================================================

-- 1. Update Certificates Bucket to be Public
UPDATE storage.buckets
SET public = true
WHERE id = 'certificates';

-- 2. Add Public Access Policy
-- This allows anyone to view certificates if they have the direct link
-- Path format: certificates/{user_id}/{certificate_id}.pdf
DROP POLICY IF EXISTS "Anyone can view certificates" ON storage.objects;
CREATE POLICY "Anyone can view certificates"
ON storage.objects FOR SELECT
USING (bucket_id = 'certificates');

-- ============================================================================
-- End of Migration
-- ============================================================================
