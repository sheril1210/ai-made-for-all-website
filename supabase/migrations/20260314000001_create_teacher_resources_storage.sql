-- ============================================================================
-- Migration: Create Teacher Resources Storage Buckets & Policies (Fixed)
-- Created: 2026-03-14
-- Story: 8.1 - Lesson Plan Database Schema & Resource Management
-- ============================================================================

-- ============================================================================
-- 1. Create Storage Buckets
-- ============================================================================

-- Lesson Plans Bucket (Private) - For downloadable PDF lesson plans
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'lesson-plans',
  'lesson-plans',
  false,
  52428800, -- 50MB
  ARRAY['application/pdf']::text[]
)
ON CONFLICT (id) DO NOTHING;

-- Lesson Resources Bucket (Private) - For supplemental materials
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'lesson-resources',
  'lesson-resources',
  false,
  104857600, -- 100MB
  ARRAY[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation', -- pptx
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',   -- docx
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif'
  ]::text[]
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 2. Storage RLS Policies
-- ============================================================================

-- SELECT policy for lesson-plans and lesson-resources
-- As per Story 8.1 request: Teachers and admins can access
CREATE POLICY "select_lesson_resources"
ON storage.objects FOR SELECT
USING (
  bucket_id IN ('lesson-plans', 'lesson-resources')
  AND (
    auth.role() = 'teacher' 
    OR auth.role() = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.profile_roles pr
      JOIN public.roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin')
        AND pr.deleted_at IS NULL
    )
  )
);

-- Management policy (INSERT/UPDATE/DELETE)
-- Admins can manage all lesson resources
CREATE POLICY "manage_lesson_resources"
ON storage.objects FOR ALL
USING (
  bucket_id IN ('lesson-plans', 'lesson-resources')
  AND (
    auth.role() = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.profile_roles pr
      JOIN public.roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'admin'
        AND pr.deleted_at IS NULL
    )
  )
);

-- Service role policy
CREATE POLICY "service_role_manage_lesson_resources"
ON storage.objects FOR ALL
USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- End of Migration
-- ============================================================================
