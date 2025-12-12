-- Migration: Add soft delete pattern to user-generated content tables
-- Version: 1.0
-- Description: Implement soft delete capability for data loss prevention

-- Add deleted_at column to assessments table
ALTER TABLE IF EXISTS assessments
ADD COLUMN deleted_at TIMESTAMP NULL;

CREATE INDEX IF NOT EXISTS idx_assessments_deleted_at
ON assessments(deleted_at)
WHERE deleted_at IS NOT NULL;

-- Add deleted_at column to certificates table
ALTER TABLE IF EXISTS certificates
ADD COLUMN deleted_at TIMESTAMP NULL;

CREATE INDEX IF NOT EXISTS idx_certificates_deleted_at
ON certificates(deleted_at)
WHERE deleted_at IS NOT NULL;

-- Add deleted_at column to user_profiles table
ALTER TABLE IF EXISTS user_profiles
ADD COLUMN deleted_at TIMESTAMP NULL;

CREATE INDEX IF NOT EXISTS idx_user_profiles_deleted_at
ON user_profiles(deleted_at)
WHERE deleted_at IS NOT NULL;

-- Create view for active assessments
CREATE OR REPLACE VIEW assessments_active AS
SELECT * FROM assessments
WHERE deleted_at IS NULL;

-- Create view for active certificates
CREATE OR REPLACE VIEW certificates_active AS
SELECT * FROM certificates
WHERE deleted_at IS NULL;

-- Create view for active user profiles
CREATE OR REPLACE VIEW user_profiles_active AS
SELECT * FROM user_profiles
WHERE deleted_at IS NULL;

-- Soft delete function for assessments
CREATE OR REPLACE FUNCTION soft_delete_assessment(assessment_id UUID)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  deleted_at TIMESTAMP
) AS $$
BEGIN
  RETURN QUERY
  UPDATE assessments
  SET deleted_at = NOW()
  WHERE id = assessment_id AND deleted_at IS NULL
  RETURNING assessments.id, assessments.user_id, assessments.deleted_at;

  IF NOT FOUND THEN
    RAISE NOTICE 'Assessment % not found or already deleted', assessment_id;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Soft delete function for certificates
CREATE OR REPLACE FUNCTION soft_delete_certificate(certificate_id UUID)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  deleted_at TIMESTAMP
) AS $$
BEGIN
  RETURN QUERY
  UPDATE certificates
  SET deleted_at = NOW()
  WHERE id = certificate_id AND deleted_at IS NULL
  RETURNING certificates.id, certificates.user_id, certificates.deleted_at;

  IF NOT FOUND THEN
    RAISE NOTICE 'Certificate % not found or already deleted', certificate_id;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Restore soft-deleted assessment
CREATE OR REPLACE FUNCTION restore_assessment(assessment_id UUID)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  deleted_at TIMESTAMP
) AS $$
BEGIN
  RETURN QUERY
  UPDATE assessments
  SET deleted_at = NULL
  WHERE id = assessment_id AND deleted_at IS NOT NULL
  RETURNING assessments.id, assessments.user_id, assessments.deleted_at;

  IF NOT FOUND THEN
    RAISE NOTICE 'Assessment % not found or not deleted', assessment_id;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Restore soft-deleted certificate
CREATE OR REPLACE FUNCTION restore_certificate(certificate_id UUID)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  deleted_at TIMESTAMP
) AS $$
BEGIN
  RETURN QUERY
  UPDATE certificates
  SET deleted_at = NULL
  WHERE id = certificate_id AND deleted_at IS NOT NULL
  RETURNING certificates.id, certificates.user_id, certificates.deleted_at;

  IF NOT FOUND THEN
    RAISE NOTICE 'Certificate % not found or not deleted', certificate_id;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Hard delete function (admin only, use with caution)
CREATE OR REPLACE FUNCTION hard_delete_assessment(assessment_id UUID)
RETURNS TABLE (
  id UUID,
  deleted_count INT
) AS $$
DECLARE
  v_deleted_count INT;
BEGIN
  DELETE FROM assessments WHERE id = assessment_id;
  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;

  RETURN QUERY
  SELECT assessment_id, v_deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Audit trigger for soft deletes
CREATE TABLE IF NOT EXISTS soft_delete_audit (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  table_name VARCHAR(255) NOT NULL,
  record_id UUID NOT NULL,
  user_id UUID,
  deleted_at TIMESTAMP DEFAULT NOW(),
  deleted_by UUID NOT NULL REFERENCES auth.users(id),
  reason VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION log_soft_delete()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.deleted_at IS NOT NULL AND OLD.deleted_at IS NULL THEN
    INSERT INTO soft_delete_audit (table_name, record_id, user_id, deleted_by)
    VALUES (TG_TABLE_NAME, NEW.id, NEW.user_id, auth.uid());
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for audit logging
CREATE TRIGGER assess_soft_delete_audit
AFTER UPDATE ON assessments
FOR EACH ROW
EXECUTE FUNCTION log_soft_delete();

CREATE TRIGGER cert_soft_delete_audit
AFTER UPDATE ON certificates
FOR EACH ROW
EXECUTE FUNCTION log_soft_delete();

-- Enable RLS on soft_delete_audit
ALTER TABLE soft_delete_audit ENABLE ROW LEVEL SECURITY;

-- RLS policy for soft_delete_audit
CREATE POLICY "Users can view their own soft delete records"
ON soft_delete_audit FOR SELECT
USING (user_id = auth.uid() OR deleted_by = auth.uid());

CREATE POLICY "Admin can view all soft delete records"
ON soft_delete_audit FOR SELECT
USING (EXISTS (
  SELECT 1 FROM user_profiles
  WHERE id = auth.uid() AND role = 'admin' AND deleted_at IS NULL
));
