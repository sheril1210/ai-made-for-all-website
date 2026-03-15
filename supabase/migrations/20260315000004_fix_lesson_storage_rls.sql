-- ============================================================================
-- Migration: Fix Teacher Resources Storage RLS (Story 8.8 / 8.1)
-- Description: Ensures Admins and Teachers can manage storage objects correctly.
-- ============================================================================

-- 1. Drop existing problematic policies
DROP POLICY IF EXISTS "select_lesson_resources" ON storage.objects;
DROP POLICY IF EXISTS "manage_lesson_resources" ON storage.objects;

-- 2. Refined SELECT policy (Teachers/Admins can see everything in these buckets)
CREATE POLICY "select_lesson_resources"
ON storage.objects FOR SELECT
USING (
  bucket_id IN ('lesson-plans', 'lesson-resources')
  AND (
    EXISTS (
      SELECT 1 FROM public.profile_roles pr
      JOIN public.roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name IN ('teacher', 'admin')
        AND pr.deleted_at IS NULL
    )
  )
);

-- 3. Management policy for ADMINS (Full access to both buckets)
-- Explicitly split into INSERT/UPDATE/DELETE/SELECT to ensure 'WITH CHECK' is handled
CREATE POLICY "admin_manage_lesson_plans"
ON storage.objects FOR ALL
TO authenticated
USING (
  bucket_id IN ('lesson-plans', 'lesson-resources')
  AND EXISTS (
    SELECT 1 FROM public.profile_roles pr
    JOIN public.roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
)
WITH CHECK (
  bucket_id IN ('lesson-plans', 'lesson-resources')
  AND EXISTS (
    SELECT 1 FROM public.profile_roles pr
    JOIN public.roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);

-- 4. Management policy for TEACHERS (Only lesson-resources)
-- Note: Teachers should NOT modify the main lesson-plans bucket (Admin only)
CREATE POLICY "teacher_manage_lesson_resources"
ON storage.objects FOR ALL
TO authenticated
USING (
  bucket_id = 'lesson-resources'
  AND EXISTS (
    SELECT 1 FROM public.profile_roles pr
    JOIN public.roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'teacher'
      AND pr.deleted_at IS NULL
  )
)
WITH CHECK (
  bucket_id = 'lesson-resources'
  AND EXISTS (
    SELECT 1 FROM public.profile_roles pr
    JOIN public.roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'teacher'
      AND pr.deleted_at IS NULL
  )
);

-- 5. Fix bucket metadata if missing (Update mime types to be safe)
UPDATE storage.buckets 
SET 
  allowed_mime_types = ARRAY['application/pdf']::text[]
WHERE id = 'lesson-plans';

UPDATE storage.buckets 
SET 
  allowed_mime_types = ARRAY[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif'
  ]::text[]
WHERE id = 'lesson-resources';
