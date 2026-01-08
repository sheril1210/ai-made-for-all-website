-- ============================================================================
-- Migration: Finalize Course Management Schema (Epic 3)
-- Created: 2025-12-30
-- Description: Adds hard delete prevention triggers and documents soft delete pattern
--              for courses, modules, and enrollments.
-- ============================================================================

-- ============================================================================
-- SOFT DELETE PATTERN DOCUMENTATION
-- ============================================================================
-- This project uses a consistent soft delete pattern for data integrity:
-- 1. Tables have a `deleted_at` TIMESTAMPTZ column (default NULL).
-- 2. Indexes on key fields include `WHERE deleted_at IS NULL`.
-- 3. RLS policies include `deleted_at IS NULL` for standard user access.
-- 4. A `BEFORE DELETE` trigger converts hard `DELETE` to soft `UPDATE`.
--
-- How to Soft Delete:
--   UPDATE table_name SET deleted_at = now() WHERE id = '...';
--
-- How to Restore:
--   UPDATE table_name SET deleted_at = NULL WHERE id = '...';
--
-- How to Query Active:
--   SELECT * FROM table_name WHERE deleted_at IS NULL;
-- ============================================================================

-- ============================================================================
-- LAYER 5: Physical Hard Delete Prevention
-- ============================================================================

-- Courses table
CREATE TRIGGER prevent_hard_delete_courses
BEFORE DELETE ON courses
FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();

COMMENT ON TRIGGER prevent_hard_delete_courses ON courses IS
  'Layer 5 enforcement: Converts hard DELETE to soft delete (deleted_at = now())';

-- Modules table
CREATE TRIGGER prevent_hard_delete_modules
BEFORE DELETE ON modules
FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();

COMMENT ON TRIGGER prevent_hard_delete_modules ON modules IS
  'Layer 5 enforcement: Converts hard DELETE to soft delete (deleted_at = now())';

-- Enrollments table
CREATE TRIGGER prevent_hard_delete_enrollments
BEFORE DELETE ON enrollments
FOR EACH ROW EXECUTE FUNCTION prevent_hard_delete();

COMMENT ON TRIGGER prevent_hard_delete_enrollments ON enrollments IS
  'Layer 5 enforcement: Converts hard DELETE to soft delete (deleted_at = now())';

-- ============================================================================
-- Additional Documentation Comments
-- ============================================================================

COMMENT ON COLUMN courses.deleted_at IS 'Timestamp for soft delete. NULL means the record is active.';
COMMENT ON COLUMN modules.deleted_at IS 'Timestamp for soft delete. NULL means the record is active.';
COMMENT ON COLUMN enrollments.deleted_at IS 'Timestamp for soft delete. NULL means the record is active.';

-- ============================================================================
-- End of Migration
-- ============================================================================
