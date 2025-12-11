-- ============================================================================
-- Migration: Layer 5 - Hard Delete Prevention Triggers
-- Created: 2025-12-11
-- Story: 1.5 - Database Foundation (Enforcement Layer 5)
-- ============================================================================

-- ============================================================================
-- LAYER 5: Physical Hard Delete Prevention
-- ============================================================================
-- PostgreSQL BEFORE DELETE triggers intercept hard deletes and convert them
-- to soft deletes (UPDATE SET deleted_at = now()) automatically.
--
-- This makes hard deletes PHYSICALLY IMPOSSIBLE at the database level,
-- providing the strongest layer of data protection for compliance.
--
-- Why this is critical:
-- - Prevents accidental data loss from application bugs
-- - Enforces COPPA/FERPA compliance at database level
-- - Protects against malicious or careless DELETE queries
-- - Ensures audit trail can never be destroyed
-- - Makes data retention policy enforceable by the database itself
-- ============================================================================

-- ============================================================================
-- Generic Trigger Function for Soft Delete Enforcement
-- ============================================================================

CREATE OR REPLACE FUNCTION prevent_hard_delete()
RETURNS TRIGGER AS $$
BEGIN
  -- Instead of deleting, mark as soft-deleted
  -- This converts DELETE to UPDATE automatically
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
-- Apply Hard Delete Prevention to All User-Generated Tables
-- ============================================================================

-- Profiles table
CREATE TRIGGER prevent_hard_delete_profiles
BEFORE DELETE ON profiles
FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();

COMMENT ON TRIGGER prevent_hard_delete_profiles ON profiles IS
  'Layer 5 enforcement: Converts hard DELETE to soft delete (deleted_at = now())';

-- Profile_roles table
CREATE TRIGGER prevent_hard_delete_profile_roles
BEFORE DELETE ON profile_roles
FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();

COMMENT ON TRIGGER prevent_hard_delete_profile_roles ON profile_roles IS
  'Layer 5 enforcement: Converts hard DELETE to soft delete (deleted_at = now())';

-- ============================================================================
-- Documentation for Future Tables
-- ============================================================================

-- For any new user-generated table with deleted_at field, add this trigger:
--
-- CREATE TRIGGER prevent_hard_delete_<table_name>
-- BEFORE DELETE ON <table_name>
-- FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();
--
-- This ensures all tables with soft delete pattern are protected from
-- physical deletion at the database level.

-- ============================================================================
-- Testing the Protection
-- ============================================================================

-- To verify Layer 5 protection works:
-- 1. Try: DELETE FROM profiles WHERE id = '<some-uuid>';
-- 2. Result: No rows actually deleted, instead deleted_at is set
-- 3. Verify: SELECT deleted_at FROM profiles WHERE id = '<some-uuid>';
-- 4. Expected: deleted_at will have a timestamp, not NULL

-- ============================================================================
-- Override for Administrative Cleanup (Use with Extreme Caution)
-- ============================================================================

-- In rare cases where physical deletion is required (e.g., GDPR right to be forgotten),
-- the trigger can be temporarily disabled by a superuser:
--
-- ALTER TABLE profiles DISABLE TRIGGER prevent_hard_delete_profiles;
-- DELETE FROM profiles WHERE id = '<uuid>';
-- ALTER TABLE profiles ENABLE TRIGGER prevent_hard_delete_profiles;
--
-- This should ONLY be done:
-- - By database administrators with proper authorization
-- - For legally mandated data removal (GDPR, etc.)
-- - With full audit logging and approval process
-- - Never in normal application operations

-- ============================================================================
-- End of Migration
-- ============================================================================
