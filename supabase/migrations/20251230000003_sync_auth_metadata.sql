-- Migration: Sync Auth Metadata to Profiles
-- Description: Adds email and last_sign_in_at to profiles and keeps them in sync via triggers.
-- This avoids cross-schema join issues in views and APIs.

-- 1. Add columns to profiles if they don't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'email') THEN
        ALTER TABLE profiles ADD COLUMN email TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'last_sign_in_at') THEN
        ALTER TABLE profiles ADD COLUMN last_sign_in_at TIMESTAMPTZ;
    END IF;
END $$;

-- 2. Create or replace the sync function
CREATE OR REPLACE FUNCTION public.handle_auth_user_changes()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.profiles
  SET 
    email = NEW.email,
    last_sign_in_at = NEW.last_sign_in_at
  WHERE id = NEW.id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Create triggers on auth.users (requires superuser/postgres)
DROP TRIGGER IF EXISTS on_auth_user_updated ON auth.users;
CREATE TRIGGER on_auth_user_updated
  AFTER UPDATE OF email, last_sign_in_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_auth_user_changes();

-- 4. Backfill existing data
UPDATE public.profiles p
SET 
  email = u.email,
  last_sign_in_at = u.last_sign_in_at
FROM auth.users u
WHERE p.id = u.id;

COMMENT ON COLUMN profiles.email IS 'Mirrored from auth.users for efficient querying';
COMMENT ON COLUMN profiles.last_sign_in_at IS 'Mirrored from auth.users for admin dashboard visibility';
