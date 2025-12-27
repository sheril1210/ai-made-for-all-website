-- Ensure account_status column exists in profiles table
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'account_status') THEN
        ALTER TABLE profiles ADD COLUMN account_status TEXT DEFAULT 'active';
        COMMENT ON COLUMN profiles.account_status IS 'User account status (active, pending_age_verification, pending_parental_consent, suspended)';
    END IF;
END $$;

-- Add INSERT policy for students table
-- Allows students to insert their own record during age verification
DROP POLICY IF EXISTS "Students can insert their own record" ON students;
CREATE POLICY "Students can insert their own record"
  ON students FOR INSERT
  WITH CHECK (auth.uid() = id);

COMMENT ON POLICY "Students can insert their own record" ON students IS 
  'Allows authenticated students to create their own student record during age verification. 
   The id must match the authenticated user id (auth.uid()).';

-- Ensure students can update their own record
DROP POLICY IF EXISTS "Students can update their own record" ON students;
CREATE POLICY "Students can update their own record"
  ON students FOR UPDATE
  USING (auth.uid() = id AND deleted_at IS NULL);

-- Ensure users can update their own profile (including account_status)
DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = id AND deleted_at IS NULL);
