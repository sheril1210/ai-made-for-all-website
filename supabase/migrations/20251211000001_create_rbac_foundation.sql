-- ============================================================================
-- Migration: RBAC Foundation (Epic 1)
-- Created: 2025-12-11
-- Story: 1.5 - Database Foundation with RBAC + Soft Delete
-- ============================================================================

-- SOFT DELETE PATTERN
-- All user-generated tables use deleted_at TIMESTAMPTZ NULL
-- NULL = active, NOT NULL = deleted
--
-- Why soft delete is mandatory:
-- - COPPA compliance (cannot destroy minor user records)
-- - FERPA compliance (educational records must be retained)
-- - Certificate verification (certificates must remain verifiable)
-- - Moderation audit (Q&A requires history)
-- - Analytics integrity (historic data cannot disappear)
-- - Parent-child relationships (must remain auditable)
--
-- Soft delete a record:
--   UPDATE profiles SET deleted_at = now() WHERE id = <id>;
--
-- Restore a soft-deleted record:
--   UPDATE profiles SET deleted_at = NULL WHERE id = <id>;
--
-- Query only active records:
--   SELECT * FROM profiles WHERE deleted_at IS NULL;
--
-- RLS policies MUST include: AND deleted_at IS NULL

-- ============================================================================
-- Table 1: profiles (User profiles)
-- ============================================================================

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

COMMENT ON TABLE profiles IS 'User profiles linked to Supabase Auth users';
COMMENT ON COLUMN profiles.deleted_at IS 'Soft delete timestamp - NULL = active, NOT NULL = deleted';

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can read their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id AND deleted_at IS NULL);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id AND deleted_at IS NULL);

CREATE POLICY "Service role can manage all profiles"
  ON profiles FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- Table 2: roles (Reference data: student, teacher, parent, professional)
-- ============================================================================

CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL CHECK (name IN ('student', 'teacher', 'parent', 'professional', 'admin')),
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

COMMENT ON TABLE roles IS 'User role reference data (read-only)';

-- Seed roles data
INSERT INTO roles (name) VALUES
  ('student'),
  ('teacher'),
  ('parent'),
  ('professional'),
  ('admin')
ON CONFLICT (name) DO NOTHING;

-- Enable RLS
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for roles (read-only for all authenticated users)
CREATE POLICY "Anyone can read roles"
  ON roles FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Service role can manage roles"
  ON roles FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- Table 3: profile_roles (Many-to-many join table)
-- ============================================================================

CREATE TABLE IF NOT EXISTS profile_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT NULL,
  UNIQUE (user_id, role_id)
);

COMMENT ON TABLE profile_roles IS 'User-to-role assignments (supports multiple roles per user)';
COMMENT ON COLUMN profile_roles.deleted_at IS 'Soft delete timestamp for role revocation';

-- Indexes
CREATE INDEX idx_profile_roles_user_id ON profile_roles(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_profile_roles_role_id ON profile_roles(role_id) WHERE deleted_at IS NULL;

-- Enable RLS
ALTER TABLE profile_roles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profile_roles
CREATE POLICY "Users can read their own active roles"
  ON profile_roles FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Service role can manage all profile_roles"
  ON profile_roles FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- Helper Functions
-- ============================================================================

-- Function: Check if user has a specific role
CREATE OR REPLACE FUNCTION has_role(p_user_id UUID, p_role_name TEXT)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = p_user_id
      AND r.name = p_role_name
      AND pr.deleted_at IS NULL
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- Function: Get user's primary role (first active role)
CREATE OR REPLACE FUNCTION get_primary_role(p_user_id UUID)
RETURNS TEXT AS $$
  SELECT r.name
  FROM profile_roles pr
  JOIN roles r ON r.id = pr.role_id
  WHERE pr.user_id = p_user_id
    AND pr.deleted_at IS NULL
  ORDER BY pr.created_at ASC
  LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER;

-- ============================================================================
-- Triggers for updated_at
-- ============================================================================

-- Create trigger function for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to profiles
CREATE TRIGGER profiles_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- End of Migration
-- ============================================================================
