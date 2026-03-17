-- ============================================================================
-- Migration: Learning Outcomes & Success Reports (Story 9.7)
-- Created: 2026-03-17
-- Description: 
-- 1. Create generated_reports table to store report metadata and status
-- 2. Add RLS policies for reports access
-- ============================================================================

-- 1. Create generated_reports table
CREATE TABLE IF NOT EXISTS generated_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    report_type TEXT NOT NULL, -- e.g., 'learning_outcomes', 'course_completion'
    file_name TEXT NOT NULL,
    file_size INTEGER NOT NULL DEFAULT 0,
    filters JSONB NOT NULL DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed'
    storage_path TEXT, -- path in supabase storage
    error_message TEXT,
    generated_at TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ DEFAULT now(),
    deleted_at TIMESTAMPTZ
);

-- 2. Enable RLS
ALTER TABLE generated_reports ENABLE ROW LEVEL SECURITY;

-- 3. RLS Policies
-- Users can see their own reports
CREATE POLICY select_own_reports ON generated_reports
FOR SELECT
USING (auth.uid() = user_id AND deleted_at IS NULL);

-- Admins can see all reports
CREATE POLICY select_all_reports_admin ON generated_reports
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);

-- Users can delete their own reports (soft delete)
CREATE POLICY delete_own_reports ON generated_reports
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Users can insert their own reports
CREATE POLICY insert_own_reports ON generated_reports
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- 4. Grant access
GRANT SELECT, INSERT, UPDATE ON generated_reports TO authenticated;
GRANT SELECT, INSERT, UPDATE ON generated_reports TO service_role;

-- 5. Create storage bucket for reports (if not exists through RPC or manual)
-- Note: This is usually done via supabase_admin or migrations that use extensions
-- For now we assume the reports-bucket exists or will be created.
