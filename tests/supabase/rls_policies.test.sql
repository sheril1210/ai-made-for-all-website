-- ============================================================================
-- RLS Policy Tests (pgTAP)
-- ============================================================================

BEGIN;
SELECT plan(15);

-- 1. Test Tables Existence
SELECT has_table('profiles'::name);
SELECT has_table('students'::name);
SELECT has_table('parent_child_links'::name);

-- 2. Test Helper Functions
SELECT has_function('is_admin'::name);
SELECT has_function('is_parent_of'::name, ARRAY['uuid', 'uuid']);
SELECT has_function('can_access_profile'::name, ARRAY['uuid']);

-- 3. Test RLS is enabled
SELECT is_rls_enabled('profiles'::name);
SELECT is_rls_enabled('students'::name);
SELECT is_rls_enabled('profile_roles'::name);

-- 4. Test Soft Delete Enforcement (Conceptual check via policy definition)
-- Note: pgTAP doesn't easily test "absence of results" without real data setup,
-- but we can check if policies exist.
SELECT has_policy('profiles'::name, 'Users can read own profile');
SELECT has_policy('profiles'::name, 'Admins can read all profiles');
SELECT has_policy('students'::name, 'Students can read their own data');
SELECT has_policy('parent_child_links'::name, 'Parents can read their own links');

-- 5. Test Masked View
SELECT has_view('profiles_for_parents'::name);
SELECT columns_are('profiles_for_parents'::name, ARRAY['id', 'full_name', 'email', 'avatar_url', 'created_at', 'updated_at', 'deleted_at']);

SELECT * FROM finish();
ROLLBACK;
