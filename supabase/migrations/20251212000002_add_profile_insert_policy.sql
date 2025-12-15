-- ============================================================================
-- Migration: Add INSERT Policies for Signup (Signup Fix)
-- Created: 2025-12-12
-- Description: Allows users to insert their own profile and role during signup
-- ============================================================================

-- Add INSERT policy for profiles table
-- Users can insert their own profile (where id = auth.uid())
CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

COMMENT ON POLICY "Users can insert their own profile" ON profiles IS 
  'Allows authenticated users to create their own profile during signup. 
   The profile id must match the authenticated user id (auth.uid()).';

-- Add INSERT policy for profile_roles table
-- Users can insert their own role assignment (where user_id = auth.uid())
CREATE POLICY "Users can insert their own role"
  ON profile_roles FOR INSERT
  WITH CHECK (user_id = auth.uid());

COMMENT ON POLICY "Users can insert their own role" ON profile_roles IS 
  'Allows authenticated users to assign their own role during signup. 
   The user_id must match the authenticated user id (auth.uid()).';

