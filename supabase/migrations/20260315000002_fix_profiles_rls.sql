-- Migration: Allow authenticated users to read other profiles
-- Reason: Required to display teacher names for shared courses on the student dashboard.

CREATE POLICY "Authenticated users can read all active profiles"
  ON profiles FOR SELECT
  USING (auth.uid() IS NOT NULL AND deleted_at IS NULL);
