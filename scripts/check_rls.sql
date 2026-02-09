
-- Check if the current user (teacher) can see profiles
select count(*) from profiles;

-- Check if there are ANY profiles at all (as admin/superuser)
-- Note: This script runs as the user executing it. If run via dashboard, it's the authenticated user.
-- To test as a specific user, we'd need to simulate auth.

-- Let's just check the policy definition again
select * from pg_policies where tablename = 'profiles';
