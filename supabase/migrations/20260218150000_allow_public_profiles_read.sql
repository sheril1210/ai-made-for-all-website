
-- Migration: Allow Authenticated Users to Read All Profiles
-- Reason: Q&A feature requires displaying user names and avatars. Profile table contains no sensitive PII.

DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Authenticated users can read all profiles" ON profiles;

CREATE POLICY "Authenticated users can read all profiles"
  ON profiles FOR SELECT
  USING (auth.role() = 'authenticated' AND deleted_at IS NULL);
