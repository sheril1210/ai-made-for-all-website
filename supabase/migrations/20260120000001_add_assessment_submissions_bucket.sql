-- ============================================================================
-- Migration: Add Assessment Submissions Bucket
-- Story: 5.4 - File Upload Assessment
-- ============================================================================

-- 1. Create Storage Bucket (Private)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'assessment-submissions',
  'assessment-submissions',
  false,
  10485760, -- 10MB
  ARRAY['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png']::text[]
)
ON CONFLICT (id) DO NOTHING;

-- 2. RLS Policies

-- Policy: Select Own Submissions
-- Students can download/view their own files
CREATE POLICY "select_own_submissions"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'assessment-submissions' 
  AND (
      -- Extract user_id from path: {user_id}/{attempt_id}/{question_id}/{filename}
      (storage.foldername(name))[1] = auth.uid()::text
      OR
      -- Admins can view all
      EXISTS (
        SELECT 1 FROM profile_roles pr
        JOIN roles r ON r.id = pr.role_id
        WHERE pr.user_id = auth.uid()
          AND r.name = 'admin'
          AND pr.deleted_at IS NULL
      )
  )
);

-- Policy: Insert Own Submissions
-- Students can upload files only to their own folder
CREATE POLICY "insert_own_submissions"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'assessment-submissions' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Update Own Submissions (for file replacement)
CREATE POLICY "update_own_submissions"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'assessment-submissions' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Delete Own Submissions (for file replacement)
CREATE POLICY "delete_own_submissions"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'assessment-submissions' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);
