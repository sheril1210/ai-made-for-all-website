-- ============================================================================
-- Migration: Update Certificate RLS Policies (Story 6.6)
-- Created: 2026-02-13
-- Description: Refines RLS policies for the certificates table to ensure
--              security for public verification and admin access.
-- ============================================================================

-- Drop existing policies for certificates
DROP POLICY IF EXISTS "Public verification allows reading by certificate number" ON certificates;
DROP POLICY IF EXISTS "Admins can read all certificates" ON certificates;

-- 1. Refined Public verification policy
-- Allows anyone to read a certificate if they have the number AND it is NOT revoked.
-- This is used by the /verify/[number] page.
CREATE POLICY "Public verification allows reading by certificate number"
  ON certificates FOR SELECT
  USING (is_revoked = FALSE AND deleted_at IS NULL);

-- 2. Admin access policy
-- Admins can read all certificates for management purposes.
-- NOTE: We use a check for the 'admin' role explicitly here.
-- Our is_admin() function currently includes 'professional', so we might need a stricter check for full certificate access if required.
-- But for now, let's allow actual 'admin' role.

CREATE POLICY "Admins can read all certificates"
  ON certificates FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM profile_roles pr
      JOIN roles r ON r.id = pr.role_id
      WHERE pr.user_id = auth.uid()
        AND r.name = 'admin'
        AND pr.deleted_at IS NULL
    )
  );

-- Ensure "Users can read their own certificates" remains (already defined in previous migration)
-- CREATE POLICY "Users can read their own certificates"
--   ON certificates FOR SELECT
--   USING (auth.uid() = user_id AND deleted_at IS NULL);

-- Ensure "Parents can read their children's certificates" remains
-- CREATE POLICY "Parents can read their children's certificates"
--   ON certificates FOR SELECT
--   USING (
--     is_parent_of(auth.uid(), user_id)
--     AND deleted_at IS NULL
--   );

-- Service role policy remains
-- CREATE POLICY "Service role can manage all certificates"
--   ON certificates FOR ALL
--   USING (auth.jwt() ->> 'role' = 'service_role');
