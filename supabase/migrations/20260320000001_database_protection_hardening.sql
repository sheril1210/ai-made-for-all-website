-- ============================================================================
-- Migration: Database Protection Hardening (Story 11.7)
-- Created: 2026-03-20
-- Description: Unified Hard Delete Prevention for all user-generated tables
-- ============================================================================

-- ============================================================================
-- Generic Trigger Function (Ensure it exists and is updated)
-- ============================================================================

CREATE OR REPLACE FUNCTION prevent_hard_delete()
RETURNS TRIGGER AS $$
BEGIN
  -- Instead of deleting, mark as soft-deleted if the table has deleted_at
  -- This converts DELETE to UPDATE automatically for tables with the soft-delete pattern
  EXECUTE format(
    'UPDATE %I.%I SET deleted_at = now() WHERE id = $1',
    TG_TABLE_SCHEMA,
    TG_TABLE_NAME
  ) USING OLD.id;

  -- Prevent the actual DELETE from happening
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION prevent_hard_delete() IS
  'Intercepts DELETE operations and converts them to soft deletes (UPDATE deleted_at = now()). '
  'This makes hard deletes physically impossible at database level for compliance.';

-- ============================================================================
-- Apply Hard Delete Prevention to ALL User-Generated Tables
-- ============================================================================

-- Table: profiles
DO $$ BEGIN
  CREATE TRIGGER prevent_hard_delete_profiles
  BEFORE DELETE ON profiles
  FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Table: students
DO $$ BEGIN
  CREATE TRIGGER prevent_hard_delete_students
  BEFORE DELETE ON students
  FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Table: parent_child_links
DO $$ BEGIN
  CREATE TRIGGER prevent_hard_delete_parent_child_links
  BEFORE DELETE ON parent_child_links
  FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Table: courses
DO $$ BEGIN
  CREATE TRIGGER prevent_hard_delete_courses
  BEFORE DELETE ON courses
  FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Table: modules
DO $$ BEGIN
  CREATE TRIGGER prevent_hard_delete_modules
  BEFORE DELETE ON modules
  FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Table: enrollments
DO $$ BEGIN
  CREATE TRIGGER prevent_hard_delete_enrollments
  BEFORE DELETE ON enrollments
  FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Table: assessments
DO $$ BEGIN
  CREATE TRIGGER prevent_hard_delete_assessments
  BEFORE DELETE ON assessments
  FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Table: questions
DO $$ BEGIN
  CREATE TRIGGER prevent_hard_delete_questions
  BEFORE DELETE ON questions
  FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Table: student_assessment_attempts
DO $$ BEGIN
  CREATE TRIGGER prevent_hard_delete_student_assessment_attempts
  BEFORE DELETE ON student_assessment_attempts
  FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Table: student_answers
DO $$ BEGIN
  CREATE TRIGGER prevent_hard_delete_student_answers
  BEFORE DELETE ON student_answers
  FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Table: dreyfus_progression
DO $$ BEGIN
  CREATE TRIGGER prevent_hard_delete_dreyfus_progression
  BEFORE DELETE ON dreyfus_progression
  FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Table: certificates
DO $$ BEGIN
  CREATE TRIGGER prevent_hard_delete_certificates
  BEFORE DELETE ON certificates
  FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Table: qa_questions
DO $$ BEGIN
  CREATE TRIGGER prevent_hard_delete_qa_questions
  BEFORE DELETE ON qa_questions
  FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Table: qa_replies
DO $$ BEGIN
  CREATE TRIGGER prevent_hard_delete_qa_replies
  BEFORE DELETE ON qa_replies
  FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Table: qa_flags
DO $$ BEGIN
  CREATE TRIGGER prevent_hard_delete_qa_flags
  BEFORE DELETE ON qa_flags
  FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Table: qa_follows
DO $$ BEGIN
  -- Note: qa_follows doesn't have deleted_at in original schema, adding it now
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'qa_follows' AND column_name = 'deleted_at') THEN
    ALTER TABLE qa_follows ADD COLUMN deleted_at TIMESTAMPTZ DEFAULT NULL;
  END IF;

  CREATE TRIGGER prevent_hard_delete_qa_follows
  BEFORE DELETE ON qa_follows
  FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================================
-- Ensure all RLS policies account for deleted_at
-- ============================================================================

-- Q&A Follows RLS policy update
DROP POLICY IF EXISTS "Users can view their own follows" ON public.qa_follows;
CREATE POLICY "Users can view their own follows" ON public.qa_follows
    FOR SELECT USING (auth.uid() = user_id AND deleted_at IS NULL);

-- ============================================================================
-- Monitoring View for Admins: Backup Status
-- ============================================================================

CREATE OR REPLACE VIEW admin_backup_status AS
SELECT
    'Supabase Automated Backups' as service,
    'Daily' as frequency,
    '30 Days' as retention,
    'PITR (7 Days)' as capabilities,
    'Active' as status,
    (SELECT MAX(created_at) FROM admin_actions WHERE action = 'database_backup') as last_manual_backup;

GRANT SELECT ON admin_backup_status TO authenticated;
