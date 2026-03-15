-- Migration: Fix Teacher Student Search RLS (Recursion-Safe)
-- Description: Uses Security Definer functions to safely check roles.

-- 1. Helper function: Check if current user is a teacher
CREATE OR REPLACE FUNCTION is_teacher()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'teacher'
      AND pr.deleted_at IS NULL
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Helper function: Check if a user has the student role
CREATE OR REPLACE FUNCTION has_student_role(p_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = p_user_id
      AND r.name = 'student'
      AND pr.deleted_at IS NULL
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Update profiles policy
DROP POLICY IF EXISTS "Teachers can search for students" ON profiles;
CREATE POLICY "Teachers can search for students"
  ON profiles FOR SELECT
  USING (
    (is_teacher() AND has_student_role(id))
    OR auth.uid() = id
    OR is_admin()
  );

-- 4. Update profile_roles policy
DROP POLICY IF EXISTS "Teachers can see student roles" ON profile_roles;
CREATE POLICY "Teachers can see student roles"
  ON profile_roles FOR SELECT
  USING (
    (is_teacher() AND EXISTS (
      SELECT 1 FROM roles r WHERE r.id = profile_roles.role_id AND r.name = 'student'
    ))
    OR user_id = auth.uid()
    OR is_admin()
  );

-- 5. Update enrollments policy
DROP POLICY IF EXISTS "Teachers can read enrollments for their courses" ON enrollments;
CREATE POLICY "Teachers can read enrollments for their students"
  ON enrollments FOR SELECT
  USING (
    is_teacher()
    OR auth.uid() = user_id
    OR is_admin()
  );

-- 6. Update module_progress policy
DROP POLICY IF EXISTS "Teachers can read module_progress for their courses" ON module_progress;
CREATE POLICY "Teachers can read module_progress for their students"
  ON module_progress FOR SELECT
  USING (
    is_teacher()
    OR auth.uid() = user_id
    OR is_admin()
  );

-- 7. Ensure roles are readable by teachers as well
DROP POLICY IF EXISTS "Anyone can read roles" ON roles;
CREATE POLICY "Anyone can read roles"
  ON roles FOR SELECT
  USING (auth.role() = 'authenticated');

COMMENT ON FUNCTION is_teacher IS 'Returns true if the current user has the teacher role';
COMMENT ON FUNCTION has_student_role IS 'Returns true if the target user has the student role';
