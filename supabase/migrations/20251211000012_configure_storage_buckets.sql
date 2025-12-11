-- ============================================================================
-- Migration: Configure Supabase Storage Buckets for Course Content
-- Created: 2025-12-11
-- Story: 3.5 - Content Upload to Supabase Storage
-- ============================================================================

-- ============================================================================
-- Create Storage Buckets
-- ============================================================================

-- 1. Course Thumbnails (Public) - Course thumbnail images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'course-thumbnails',
  'course-thumbnails',
  true,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']::text[]
)
ON CONFLICT (id) DO NOTHING;

-- 2. Course Videos (Private) - Module video content
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'course-videos',
  'course-videos',
  false,
  524288000, -- 500MB
  ARRAY['video/mp4', 'video/quicktime', 'video/x-msvideo']::text[]
)
ON CONFLICT (id) DO NOTHING;

-- 3. Course Documents (Private) - Supplementary PDFs and documents
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'course-documents',
  'course-documents',
  false,
  52428800, -- 50MB
  ARRAY['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']::text[]
)
ON CONFLICT (id) DO NOTHING;

-- 4. Module Images (Public) - Module inline images for rich text
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'module-images',
  'module-images',
  true,
  10485760, -- 10MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']::text[]
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- Storage RLS Policies
-- ============================================================================

-- =========================================
-- Bucket: course-thumbnails (PUBLIC)
-- =========================================

-- Anyone can view course thumbnails
CREATE POLICY "Anyone can view course thumbnails"
ON storage.objects FOR SELECT
USING (bucket_id = 'course-thumbnails');

-- Only admins can upload course thumbnails
CREATE POLICY "Admins can upload course thumbnails"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'course-thumbnails'
  AND EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);

-- Only admins can update course thumbnails
CREATE POLICY "Admins can update course thumbnails"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'course-thumbnails'
  AND EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);

-- Only admins can delete course thumbnails
CREATE POLICY "Admins can delete course thumbnails"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'course-thumbnails'
  AND EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);

-- =========================================
-- Bucket: course-videos (PRIVATE)
-- =========================================

-- Enrolled users can view videos for their enrolled courses
CREATE POLICY "Enrolled users can view course videos"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'course-videos'
  AND (
    -- Admins can view all videos
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'admin'
        AND pr.deleted_at IS NULL
    )
    -- OR enrolled users can view videos for their courses
    -- Note: This requires the storage path to include course_id
    -- Path format: course-videos/{course_id}/{module_id}/{file_name}
    OR EXISTS (
      SELECT 1 FROM enrollments e
      WHERE e.user_id = auth.uid()
        AND e.deleted_at IS NULL
        -- Extract course_id from path (first directory after bucket)
        AND (storage.foldername(name))[1] = e.course_id::TEXT
    )
  )
);

-- Only admins can upload videos
CREATE POLICY "Admins can upload course videos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'course-videos'
  AND EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);

-- Only admins can update videos
CREATE POLICY "Admins can update course videos"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'course-videos'
  AND EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);

-- Only admins can delete videos
CREATE POLICY "Admins can delete course videos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'course-videos'
  AND EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);

-- =========================================
-- Bucket: course-documents (PRIVATE)
-- =========================================

-- Enrolled users can view documents for their enrolled courses
CREATE POLICY "Enrolled users can view course documents"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'course-documents'
  AND (
    -- Admins can view all documents
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'admin'
        AND pr.deleted_at IS NULL
    )
    -- OR enrolled users can view documents for their courses
    -- Path format: course-documents/{course_id}/{module_id}/{file_name}
    OR EXISTS (
      SELECT 1 FROM enrollments e
      WHERE e.user_id = auth.uid()
        AND e.deleted_at IS NULL
        AND (storage.foldername(name))[1] = e.course_id::TEXT
    )
  )
);

-- Only admins can upload documents
CREATE POLICY "Admins can upload course documents"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'course-documents'
  AND EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);

-- Only admins can update documents
CREATE POLICY "Admins can update course documents"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'course-documents'
  AND EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);

-- Only admins can delete documents
CREATE POLICY "Admins can delete course documents"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'course-documents'
  AND EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);

-- =========================================
-- Bucket: module-images (PUBLIC)
-- =========================================

-- Anyone can view module images
CREATE POLICY "Anyone can view module images"
ON storage.objects FOR SELECT
USING (bucket_id = 'module-images');

-- Only admins can upload module images
CREATE POLICY "Admins can upload module images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'module-images'
  AND EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);

-- Only admins can update module images
CREATE POLICY "Admins can update module images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'module-images'
  AND EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);

-- Only admins can delete module images
CREATE POLICY "Admins can delete module images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'module-images'
  AND EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);

-- ============================================================================
-- Storage Path Conventions (Documentation)
-- ============================================================================

-- Course Thumbnails:
--   course-thumbnails/{course_slug}-{uuid}.{ext}
--   Example: course-thumbnails/intro-to-ai-a8f3e2b1.jpg

-- Course Videos:
--   course-videos/{course_id}/{module_id}/{module_slug}-{uuid}.{ext}
--   Example: course-videos/123e4567.../456f7890.../ml-basics-intro-a8f3e2b1.mp4

-- Course Documents:
--   course-documents/{course_id}/{module_id}/{file_name}-{uuid}.{ext}
--   Example: course-documents/123e4567.../456f7890.../ml-slides-d3a9f1c2.pdf

-- Module Images:
--   module-images/{module_id}/{image_name}-{uuid}.{ext}
--   Example: module-images/456f7890.../diagram-b7e4d8f3.png

-- ============================================================================
-- End of Migration
-- ============================================================================
