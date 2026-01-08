-- Update is_admin() function to include 'professional' role
-- This allows professional users to access the admin panel and manage users
-- as requested in previous sessions.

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
$$ LANGUAGE SQL SECURITY DEFINER;
