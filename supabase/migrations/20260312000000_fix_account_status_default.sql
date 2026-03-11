-- Migration: Fix default account_status for new profiles
-- Description: Sets the default account_status to 'pending_age_verification' 
-- instead of 'active' to ensure COPPA compliance pipelines are triggered by default.

ALTER TABLE profiles ALTER COLUMN account_status SET DEFAULT 'pending_age_verification';

-- COMMENT to reflect change
COMMENT ON COLUMN profiles.account_status IS 'User account status (pending_age_verification, pending_parental_consent, active, suspended)';

-- Update any existing users who might have defaulted to 'active' but haven't verified age (optional safety)
-- We only do this for students who don't have a record in the students table yet.
UPDATE profiles p
SET account_status = 'pending_age_verification'
WHERE p.account_status = 'active'
AND NOT EXISTS (SELECT 1 FROM students s WHERE s.id = p.id)
AND EXISTS (
    SELECT 1 FROM profile_roles pr 
    JOIN roles r ON r.id = pr.role_id 
    WHERE pr.user_id = p.id AND r.name = 'student'
);
