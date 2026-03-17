-- ============================================================================
-- Migration: Setup Reports Storage Bucket (Story 9.7)
-- Created: 2026-03-17
-- Description: Create a private storage bucket for generated PDF reports
-- ============================================================================

-- 1. Create Reports Bucket (Private)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'reports',
  'reports',
  false,
  10485760, -- 10MB
  ARRAY['application/pdf']::text[]
)
ON CONFLICT (id) DO NOTHING;

-- 2. RLS Policies for reports bucket

-- Users can view their own reports
CREATE POLICY "Users can view own reports"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'reports'
  AND (storage.foldername(name))[1] = auth.uid()::TEXT
);

-- Users can upload their own reports
CREATE POLICY "Users can upload own reports"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'reports'
  AND (storage.foldername(name))[1] = auth.uid()::TEXT
);

-- Admins can view all reports
CREATE POLICY "Admins can view all reports"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'reports'
  AND EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);

-- Admins can delete any report
CREATE POLICY "Admins can delete any report"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'reports'
  AND EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);
