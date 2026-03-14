-- Migration: Fix Teacher Student Search RLS
-- Description: Allows teachers to search for students and view their roles.

-- 1. profiles: Allow teachers to SELECT basic student profile info
CREATE POLICY "Teachers can search for students"
  ON profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'teacher'
        AND pr.deleted_at IS NULL
    )
    AND EXISTS (
      SELECT 1 FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = profiles.id
        AND r.name = 'student'
        AND pr.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

-- 2. profile_roles: Allow teachers to SELECT roles of students
CREATE POLICY "Teachers can see student roles"
  ON profile_roles FOR SELECT
  USING (
    -- Teacher is the one searching
    EXISTS (
      SELECT 1 FROM profile_roles pr_auth
      JOIN roles r_auth ON r_auth.id = pr_auth.role_id
      WHERE pr_auth.user_id = auth.uid()
        AND r_auth.name = 'teacher'
        AND pr_auth.deleted_at IS NULL
    )
    -- Target user has the student role
    AND EXISTS (
      SELECT 1 FROM roles r_target
      WHERE r_target.id = profile_roles.role_id
        AND r_target.name = 'student'
    )
    AND deleted_at IS NULL
  );

COMMENT ON POLICY "Teachers can search for students" ON profiles IS 'Allows teachers to find students for class enrollment';
COMMENT ON POLICY "Teachers can see student roles" ON profile_roles IS 'Allows teachers to verify student roles during search';
