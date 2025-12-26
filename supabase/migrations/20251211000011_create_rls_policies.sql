-- ============================================================================
-- Migration: Comprehensive RLS Policies with Soft Delete (Story 2.11)
-- Created: 2025-12-11
-- Description: Row Level Security policies for all auth-related tables
--              with soft delete enforcement and parent compliance visibility
-- ============================================================================

-- ============================================================================
-- Helper Functions
-- ============================================================================

-- Function: Check if current user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- Function: Check if user can access a profile
CREATE OR REPLACE FUNCTION can_access_profile(p_profile_id UUID)
RETURNS BOOLEAN AS $$
  SELECT
    -- User can access their own profile
    auth.uid() = p_profile_id
    -- OR user is a parent of the profile
    OR is_parent_of(auth.uid(), p_profile_id)
    -- OR user is admin
    OR is_admin();
$$ LANGUAGE SQL SECURITY DEFINER;

-- Function: Get all roles for a user
CREATE OR REPLACE FUNCTION get_user_roles(p_user_id UUID)
RETURNS TABLE(role_name TEXT) AS $$
  SELECT r.name AS role_name
  FROM profile_roles pr
  JOIN roles r ON r.id = pr.role_id
  WHERE pr.user_id = p_user_id
    AND pr.deleted_at IS NULL;
$$ LANGUAGE SQL SECURITY DEFINER;

-- ============================================================================
-- RLS Policies for profiles table
-- ============================================================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Parents can read linked child profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON profiles;
DROP POLICY IF EXISTS "Service role can manage all profiles" ON profiles;

-- Users can SELECT their own profile (active only)
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id AND deleted_at IS NULL);

-- Users can UPDATE their own profile (active only)
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id AND deleted_at IS NULL);

-- Parents can SELECT linked children profiles (masked view recommended)
-- NOTE: Parents should use masked views for child data to hide PII
CREATE POLICY "Parents can read linked child profiles"
  ON profiles FOR SELECT
  USING (
    is_parent_of(auth.uid(), id)
    AND deleted_at IS NULL
  );

-- Admins can SELECT all profiles (including deleted for audit)
CREATE POLICY "Admins can read all profiles"
  ON profiles FOR SELECT
  USING (is_admin());

-- Admins can UPDATE all profiles (including soft delete/restore)
CREATE POLICY "Admins can update all profiles"
  ON profiles FOR UPDATE
  USING (is_admin());

-- Service role can manage all profiles
CREATE POLICY "Service role can manage all profiles"
  ON profiles FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- RLS Policies for profile_roles table
-- ============================================================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can read own roles" ON profile_roles;
DROP POLICY IF EXISTS "Admins can read all roles" ON profile_roles;
DROP POLICY IF EXISTS "Admins can manage all roles" ON profile_roles;
DROP POLICY IF EXISTS "Service role can manage all roles" ON profile_roles;

-- Users can SELECT their own active roles
CREATE POLICY "Users can read own roles"
  ON profile_roles FOR SELECT
  USING (user_id = auth.uid() AND deleted_at IS NULL);

-- Admins can SELECT all roles (including deleted)
CREATE POLICY "Admins can read all roles"
  ON profile_roles FOR SELECT
  USING (is_admin());

-- Admins can INSERT/UPDATE/DELETE profile_roles
CREATE POLICY "Admins can manage all roles"
  ON profile_roles FOR ALL
  USING (is_admin());

-- Service role can manage all roles
CREATE POLICY "Service role can manage all roles"
  ON profile_roles FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- RLS Policies for students table (already defined in migration 002)
-- ============================================================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Students can read their own data" ON students;
DROP POLICY IF EXISTS "Parents can read linked student data" ON students;
DROP POLICY IF EXISTS "Admins can read all students" ON students;
DROP POLICY IF EXISTS "Admins can manage all students" ON students;
DROP POLICY IF EXISTS "Service role can manage all students" ON students;

-- Students can SELECT their own record (active only)
CREATE POLICY "Students can read their own data"
  ON students FOR SELECT
  USING (id = auth.uid() AND deleted_at IS NULL);

-- Parents can SELECT linked children's student records
CREATE POLICY "Parents can read linked student data"
  ON students FOR SELECT
  USING (
    is_parent_of(auth.uid(), id)
    AND deleted_at IS NULL
  );

-- Admins can SELECT all student records (including deleted)
CREATE POLICY "Admins can read all students"
  ON students FOR SELECT
  USING (is_admin());

-- Admins can manage all student records
CREATE POLICY "Admins can manage all students"
  ON students FOR ALL
  USING (is_admin());

-- Service role can manage all students
CREATE POLICY "Service role can manage all students"
  ON students FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- RLS Policies for parent_child_links table (updated from migration 002)
-- ============================================================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Parents can read their own links" ON parent_child_links;
DROP POLICY IF EXISTS "Children can read links to their account" ON parent_child_links;
DROP POLICY IF EXISTS "Children can update link status (accept/reject)" ON parent_child_links;
DROP POLICY IF EXISTS "Parents can create links" ON parent_child_links;
DROP POLICY IF EXISTS "Either party can soft delete link" ON parent_child_links;
DROP POLICY IF EXISTS "Admins can read all links" ON parent_child_links;
DROP POLICY IF EXISTS "Service role can manage all links" ON parent_child_links;

-- Parents can SELECT active links where they are the parent
CREATE POLICY "Parents can read their own links"
  ON parent_child_links FOR SELECT
  USING (auth.uid() = parent_id AND deleted_at IS NULL);

-- Children can SELECT active links to their account
CREATE POLICY "Children can read links to their account"
  ON parent_child_links FOR SELECT
  USING (auth.uid() = child_id AND deleted_at IS NULL);

-- Children can UPDATE link status (accept/reject)
CREATE POLICY "Children can update link status (accept/reject)"
  ON parent_child_links FOR UPDATE
  USING (auth.uid() = child_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = child_id AND deleted_at IS NULL);

-- Parents can CREATE links
CREATE POLICY "Parents can create links"
  ON parent_child_links FOR INSERT
  WITH CHECK (auth.uid() = parent_id);

-- Either party (parent or child) can soft-delete link
CREATE POLICY "Either party can soft delete link"
  ON parent_child_links FOR UPDATE
  USING (
    (auth.uid() = parent_id OR auth.uid() = child_id)
    AND deleted_at IS NULL
  )
  WITH CHECK (
    (auth.uid() = parent_id OR auth.uid() = child_id)
  );

-- Admins can SELECT all links (including deleted)
CREATE POLICY "Admins can read all links"
  ON parent_child_links FOR SELECT
  USING (is_admin());

-- Service role can manage all links
CREATE POLICY "Service role can manage all links"
  ON parent_child_links FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- RLS Policies for parental_consents table (IMMUTABLE - no soft delete)
-- ============================================================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Students can read their own consent record" ON parental_consents;
DROP POLICY IF EXISTS "Parents can read consent for linked children" ON parental_consents;
DROP POLICY IF EXISTS "Admins can read all consents" ON parental_consents;
DROP POLICY IF EXISTS "Service role can manage all consents" ON parental_consents;

-- Students can SELECT their own consent record
CREATE POLICY "Students can read their own consent record"
  ON parental_consents FOR SELECT
  USING (student_id IN (SELECT id FROM students WHERE id = auth.uid()));

-- Parents can SELECT consent records for linked children
CREATE POLICY "Parents can read consent for linked children"
  ON parental_consents FOR SELECT
  USING (
    student_id IN (
      SELECT child_id
      FROM parent_child_links
      WHERE parent_id = auth.uid()
        AND status = 'active'
        AND deleted_at IS NULL
    )
  );

-- Admins can SELECT all consent records for audit
CREATE POLICY "Admins can read all consents"
  ON parental_consents FOR SELECT
  USING (is_admin());

-- Service role can manage all consents
CREATE POLICY "Service role can manage all consents"
  ON parental_consents FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- Masked View for Parent Access (COPPA/FERPA Compliance)
-- ============================================================================

-- Create masked view for parent access to child profiles
-- This view hides sensitive PII that parents shouldn't see
CREATE OR REPLACE VIEW profiles_for_parents AS
SELECT
  p.id,
  p.full_name,
  -- Email masked/hidden for privacy
  NULL::TEXT AS email,
  p.avatar_url,
  p.created_at,
  p.updated_at,
  -- Expose deleted_at for parents to see if child account is deactivated
  p.deleted_at
FROM profiles p
WHERE
  -- Parent can only see profiles they're linked to
  is_parent_of(auth.uid(), p.id)
  -- Show both active and deleted child accounts
  -- (parents should know if child account was deactivated)
;

COMMENT ON VIEW profiles_for_parents IS
'Masked view of child profiles for parent access. Hides email and other sensitive PII per COPPA/FERPA.';

-- Grant SELECT on masked view to authenticated users
GRANT SELECT ON profiles_for_parents TO authenticated;

-- ============================================================================
-- Admin Actions Table RLS (IMMUTABLE - no soft delete, audit log)
-- ============================================================================

-- Note: admin_actions table will be created in Story 2.10
-- This section prepares RLS policies for when the table exists

-- ============================================================================
-- End of Migration
-- ============================================================================
