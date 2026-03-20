-- ============================================================================
-- Migration: Hardened Storage Limits (Story 11.4)
-- Created: 2026-03-20
-- Description: Updating storage bucket size limits to match security hardening (NFR23 compliance)
-- ============================================================================

-- 1. Course Videos: Reduce limit from 500MB to 100MB (NFR23 compliance)
UPDATE storage.buckets
SET file_size_limit = 104857600 -- 100MB
WHERE id = 'course-videos';

-- 2. Course Documents: Reduce limit from 50MB to 10MB (NFR23 compliance)
UPDATE storage.buckets
SET file_size_limit = 10485760 -- 10MB
WHERE id = 'course-documents';

-- 3. Ensure Course Thumbnails are consistent with 5MB (already 5MB but ensuring stay)
UPDATE storage.buckets
SET file_size_limit = 5242880 -- 5MB
WHERE id = 'course-thumbnails';

-- 4. Ensure Module Images are consistent with 10MB
UPDATE storage.buckets
SET file_size_limit = 10485760 -- 10MB
WHERE id = 'module-images';

-- ============================================================================
-- End of Migration
-- ============================================================================
