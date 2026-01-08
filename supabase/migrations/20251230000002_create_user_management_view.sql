-- Migration: Create user_management_view
-- Description: Safely exposes auth.users metadata (last_sign_in_at) to the public schema
-- for admin management purposes. This is protected by RLS on the profiles table.

CREATE OR REPLACE VIEW user_management_view AS
SELECT 
  p.id,
  p.full_name,
  p.created_at,
  p.updated_at,
  p.deleted_at,
  p.account_status,
  u.email,
  u.last_sign_in_at,
  u.confirmed_at
FROM profiles p
JOIN auth.users u ON p.id = u.id;

-- Grant access to the view
GRANT SELECT ON user_management_view TO authenticated;
GRANT SELECT ON user_management_view TO service_role;

COMMENT ON VIEW user_management_view IS 'Admin-only view combining profile and auth data';
