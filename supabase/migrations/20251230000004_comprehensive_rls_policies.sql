-- ============================================================================
-- Migration: Comprehensive RLS Policies with Soft Delete Enforcement
-- Created: 2025-12-30
-- Description: Consolidates and refines RLS policies for all auth-related tables
--              to ensure consistent soft delete awareness and role-based access.
-- ============================================================================

-- ============================================================================
-- 1. Helper Functions (Consolidated and Refined)
-- ============================================================================

-- Function: Check if current user is admin or professional
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND (r.name = 'admin' OR r.name = 'professional')
      AND pr.deleted_at IS NULL
  );
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Check if user is parent of child
CREATE OR REPLACE FUNCTION is_parent_of(p_parent_id UUID, p_child_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM parent_child_links
    WHERE parent_id = p_parent_id
      AND child_id = p_child_id
      AND status = 'active'
      AND deleted_at IS NULL
  );
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Check if user can access a profile
CREATE OR REPLACE FUNCTION can_access_profile(p_profile_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (
    -- User can access their own profile
    auth.uid() = p_profile_id
    -- OR user is a parent of the profile
    OR is_parent_of(auth.uid(), p_profile_id)
    -- OR user is admin
    OR is_admin()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Get user roles (returns array of role names)
CREATE OR REPLACE FUNCTION get_user_roles(p_user_id UUID)
RETURNS TEXT[] AS $$
  SELECT COALESCE(array_agg(r.name), '{}'::TEXT[])
  FROM profile_roles pr
  JOIN roles r ON r.id = pr.role_id
  WHERE pr.user_id = p_user_id
    AND pr.deleted_at IS NULL;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- 2. Profiles Table Policies
-- ============================================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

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
  USING (auth.uid() = id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = id AND deleted_at IS NULL);

-- Parents can SELECT linked children profiles
CREATE POLICY "Parents can read linked child profiles"
  ON profiles FOR SELECT
  USING (is_parent_of(auth.uid(), id) AND deleted_at IS NULL);

-- Admins can SELECT all profiles (including deleted for audit)
CREATE POLICY "Admins can read all profiles"
  ON profiles FOR SELECT
  USING (is_admin());

-- Admins can UPDATE any profile (including soft delete/restore)
CREATE POLICY "Admins can update any profile"
  ON profiles FOR UPDATE
  USING (is_admin());

-- Service role can manage all profiles
CREATE POLICY "Service role can manage all profiles"
  ON profiles FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- 3. Profile Roles Table Policies
-- ============================================================================

ALTER TABLE profile_roles ENABLE ROW LEVEL SECURITY;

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
-- 4. Students Table Policies
-- ============================================================================

ALTER TABLE students ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Students can read their own data" ON students;
DROP POLICY IF EXISTS "Students can insert their own record" ON students;
DROP POLICY IF EXISTS "Students can update their own record" ON students;
DROP POLICY IF EXISTS "Parents can read linked student data" ON students;
DROP POLICY IF EXISTS "Admins can read all students" ON students;
DROP POLICY IF EXISTS "Admins can manage all students" ON students;
DROP POLICY IF EXISTS "Service role can manage all students" ON students;

-- Students can SELECT their own record (active only)
CREATE POLICY "Students can read their own data"
  ON students FOR SELECT
  USING (id = auth.uid() AND deleted_at IS NULL);

-- Students can INSERT their own record (during onboarding)
CREATE POLICY "Students can insert their own record"
  ON students FOR INSERT
  WITH CHECK (id = auth.uid());

-- Students can UPDATE their own record
CREATE POLICY "Students can update their own record"
  ON students FOR UPDATE
  USING (id = auth.uid() AND deleted_at IS NULL)
  WITH CHECK (id = auth.uid() AND deleted_at IS NULL);

-- Parents can SELECT linked children student records
CREATE POLICY "Parents can read linked student data"
  ON students FOR SELECT
  USING (is_parent_of(auth.uid(), id) AND deleted_at IS NULL);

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
-- 5. Parent-Child Links Table Policies
-- ============================================================================

ALTER TABLE parent_child_links ENABLE ROW LEVEL SECURITY;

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

-- Either party can soft-delete link
CREATE POLICY "Either party can soft delete link"
  ON parent_child_links FOR UPDATE
  USING (
    (auth.uid() = parent_id OR auth.uid() = child_id)
    AND deleted_at IS NULL
  )
  WITH CHECK (
    (auth.uid() = parent_id OR auth.uid() = child_id)
    -- Only allow setting deleted_at to NOW() or status changes if applicable
  );

-- Parents can CREATE links
CREATE POLICY "Parents can create links"
  ON parent_child_links FOR INSERT
  WITH CHECK (auth.uid() = parent_id);

-- Admins can SELECT all links (including deleted)
CREATE POLICY "Admins can read all links"
  ON parent_child_links FOR SELECT
  USING (is_admin());

-- Service role can manage all links
CREATE POLICY "Service role can manage all links"
  ON parent_child_links FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- 6. Parental Consents & Admin Actions Table Policies (Immutable)
-- ============================================================================

ALTER TABLE parental_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_actions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Students can read their own consent record" ON parental_consents;
DROP POLICY IF EXISTS "Parents can read consent for linked children" ON parental_consents;
DROP POLICY IF EXISTS "Admins can read all consents" ON parental_consents;
DROP POLICY IF EXISTS "Service role can manage all consents" ON parental_consents;

DROP POLICY IF EXISTS "Admins can read all admin actions" ON admin_actions;
DROP POLICY IF EXISTS "Admins can insert admin actions" ON admin_actions;
DROP POLICY IF EXISTS "Service role can manage all admin actions" ON admin_actions;

-- Parental Consents: SELECT only for students, parents, admins
CREATE POLICY "Students can read their own consent record"
  ON parental_consents FOR SELECT
  USING (student_id = auth.uid());

CREATE POLICY "Parents can read consent for linked children"
  ON parental_consents FOR SELECT
  USING (is_parent_of(auth.uid(), student_id));

CREATE POLICY "Admins can read all consents"
  ON parental_consents FOR SELECT
  USING (is_admin());

-- Admin Actions: Immutable audit log
CREATE POLICY "Admins can read all admin actions"
  ON admin_actions FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can insert admin actions"
  ON admin_actions FOR INSERT
  WITH CHECK (auth.uid() = admin_id AND is_admin());

-- Service role access
CREATE POLICY "Service role can manage all consents"
  ON parental_consents FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Service role can manage all admin actions"
  ON admin_actions FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- 7. Masked View for Parent Access
-- ============================================================================

CREATE OR REPLACE VIEW profiles_for_parents AS
SELECT
  p.id,
  p.full_name,
  NULL::TEXT AS email, -- Mask sensitive PII
  p.avatar_url,
  p.created_at,
  p.updated_at,
  p.deleted_at
FROM profiles p
WHERE is_parent_of(auth.uid(), p.id);

GRANT SELECT ON profiles_for_parents TO authenticated;

COMMENT ON VIEW profiles_for_parents IS 'Masked view of child profiles for parent access. Hides email and other sensitive PII per COPPA/FERPA.';
