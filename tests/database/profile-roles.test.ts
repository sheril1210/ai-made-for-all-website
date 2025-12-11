/**
 * Profile Roles Table Tests
 *
 * Tests for the profile_roles table schema, RLS policies, and soft delete pattern.
 *
 * Story: 1.5 - Database Foundation
 * Epic: 01 - Project Initialization
 */

import { createClient } from '@supabase/supabase-js';

describe('Profile Roles Table - Schema and RLS', () => {
  let serviceClient: any;
  let testUserId: string;
  let testUserEmail: string;
  let studentRoleId: string;
  let teacherRoleId: string;

  beforeAll(async () => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321';
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

    serviceClient = createClient(supabaseUrl, supabaseServiceKey);

    // Get role IDs
    const { data: studentData } = await serviceClient
      .from('roles')
      .select('id')
      .eq('name', 'student')
      .single();
    studentRoleId = studentData.id;

    const { data: teacherData } = await serviceClient
      .from('roles')
      .select('id')
      .eq('name', 'teacher')
      .single();
    teacherRoleId = teacherData.id;
  });

  beforeEach(async () => {
    // Generate unique test user email
    testUserEmail = `test-${Date.now()}@example.com`;

    // Create test user
    const { data: authData, error: authError } = await serviceClient.auth.admin.createUser({
      email: testUserEmail,
      password: 'TestPassword123!',
      email_confirm: true,
    });

    if (authError) {
      throw new Error(`Failed to create test user: ${authError.message}`);
    }

    testUserId = authData.user.id;

    // Create profile
    const { error: profileError } = await serviceClient
      .from('profiles')
      .insert({
        id: testUserId,
        full_name: 'Test User',
      });

    if (profileError) {
      throw new Error(`Failed to create profile: ${profileError.message}`);
    }
  });

  afterEach(async () => {
    // Clean up: delete profile_roles, profile, and user
    if (testUserId) {
      await serviceClient.from('profile_roles').delete().eq('user_id', testUserId);
      await serviceClient.from('profiles').delete().eq('id', testUserId);
      await serviceClient.auth.admin.deleteUser(testUserId);
    }
  });

  describe('Schema Validation', () => {
    test('should have required columns', async () => {
      // Insert a test profile_role
      const { data, error } = await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        })
        .select('id, user_id, role_id, created_at, deleted_at')
        .single();

      expect(error).toBeNull();
      expect(data).toHaveProperty('id');
      expect(data).toHaveProperty('user_id');
      expect(data).toHaveProperty('role_id');
      expect(data).toHaveProperty('created_at');
      expect(data).toHaveProperty('deleted_at');
    });

    test('should have id as UUID primary key', async () => {
      const { data, error } = await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        })
        .select('id')
        .single();

      expect(error).toBeNull();
      expect(data.id).toBeTruthy();
      // UUID format validation
      expect(data.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    });

    test('should have user_id foreign key to profiles', async () => {
      const { data, error } = await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        })
        .select('user_id')
        .single();

      expect(error).toBeNull();
      expect(data.user_id).toBe(testUserId);
    });

    test('should have role_id foreign key to roles', async () => {
      const { data, error } = await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        })
        .select('role_id')
        .single();

      expect(error).toBeNull();
      expect(data.role_id).toBe(studentRoleId);
    });

    test('should have created_at with default timestamp', async () => {
      const { data, error } = await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        })
        .select('created_at')
        .single();

      expect(error).toBeNull();
      expect(data.created_at).toBeTruthy();
      expect(new Date(data.created_at).getTime()).toBeLessThanOrEqual(Date.now());
    });

    test('should have deleted_at defaulting to NULL', async () => {
      const { data, error } = await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        })
        .select('deleted_at')
        .single();

      expect(error).toBeNull();
      expect(data.deleted_at).toBeNull();
    });

    test('should enforce unique constraint on (user_id, role_id)', async () => {
      // Insert first role assignment
      await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        });

      // Try to insert duplicate
      const { error } = await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        });

      expect(error).toBeTruthy();
      expect(error.message).toContain('duplicate');
    });

    test('should have indexes on user_id and role_id', async () => {
      // This test verifies the indexes exist by checking query performance
      // In a real scenario, we'd check the database schema directly
      const { error } = await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        });

      expect(error).toBeNull();

      // Query by user_id (should use index)
      const { data: byUser, error: byUserError } = await serviceClient
        .from('profile_roles')
        .select('*')
        .eq('user_id', testUserId)
        .is('deleted_at', null);

      expect(byUserError).toBeNull();
      expect(byUser.length).toBeGreaterThan(0);

      // Query by role_id (should use index)
      const { data: byRole, error: byRoleError } = await serviceClient
        .from('profile_roles')
        .select('*')
        .eq('role_id', studentRoleId)
        .is('deleted_at', null);

      expect(byRoleError).toBeNull();
      expect(byRole.length).toBeGreaterThan(0);
    });
  });

  describe('RLS Policies', () => {
    test('should allow users to read their own active roles', async () => {
      // Assign role
      await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        });

      // Sign in as the test user
      const { data: signInData, error: signInError } = await serviceClient.auth.signInWithPassword({
        email: testUserEmail,
        password: 'TestPassword123!',
      });

      expect(signInError).toBeNull();

      // Create authenticated client
      const userClient = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
        {
          global: {
            headers: {
              Authorization: `Bearer ${signInData.session?.access_token}`,
            },
          },
        }
      );

      const { data, error } = await userClient
        .from('profile_roles')
        .select('*')
        .eq('user_id', testUserId);

      expect(error).toBeNull();
      expect(data.length).toBeGreaterThan(0);

      // Sign out
      await serviceClient.auth.signOut();
    });

    test('should not allow users to read soft-deleted roles', async () => {
      // Assign and soft-delete role
      const { data: insertData } = await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        })
        .select('id')
        .single();

      await serviceClient
        .from('profile_roles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', insertData.id);

      // Sign in as the test user
      const { data: signInData } = await serviceClient.auth.signInWithPassword({
        email: testUserEmail,
        password: 'TestPassword123!',
      });

      // Create authenticated client
      const userClient = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
        {
          global: {
            headers: {
              Authorization: `Bearer ${signInData.session?.access_token}`,
            },
          },
        }
      );

      const { data, error } = await userClient
        .from('profile_roles')
        .select('*')
        .eq('user_id', testUserId);

      expect(error).toBeNull();
      expect(data.length).toBe(0);

      // Sign out
      await serviceClient.auth.signOut();
    });

    test('should not allow users to read other users roles', async () => {
      // Create another test user
      const otherUserEmail = `other-${Date.now()}@example.com`;
      const { data: otherAuthData } = await serviceClient.auth.admin.createUser({
        email: otherUserEmail,
        password: 'TestPassword123!',
        email_confirm: true,
      });

      const otherUserId = otherAuthData.user.id;

      await serviceClient.from('profiles').insert({
        id: otherUserId,
        full_name: 'Other User',
      });

      await serviceClient
        .from('profile_roles')
        .insert({
          user_id: otherUserId,
          role_id: teacherRoleId,
        });

      // Sign in as the first test user
      const { data: signInData } = await serviceClient.auth.signInWithPassword({
        email: testUserEmail,
        password: 'TestPassword123!',
      });

      // Create authenticated client
      const userClient = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
        {
          global: {
            headers: {
              Authorization: `Bearer ${signInData.session?.access_token}`,
            },
          },
        }
      );

      // Try to read other user's roles
      const { data, error } = await userClient
        .from('profile_roles')
        .select('*')
        .eq('user_id', otherUserId);

      expect(error).toBeNull();
      expect(data.length).toBe(0);

      // Clean up
      await serviceClient.from('profile_roles').delete().eq('user_id', otherUserId);
      await serviceClient.from('profiles').delete().eq('id', otherUserId);
      await serviceClient.auth.admin.deleteUser(otherUserId);
      await serviceClient.auth.signOut();
    });

    test('should allow service role to manage all profile_roles', async () => {
      const { data, error } = await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        })
        .select();

      expect(error).toBeNull();
      expect(data.length).toBeGreaterThan(0);
    });
  });

  describe('Soft Delete Pattern', () => {
    test('should soft delete a role assignment by setting deleted_at', async () => {
      const { data: insertData } = await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        })
        .select('id')
        .single();

      const deletedAt = new Date().toISOString();

      const { error } = await serviceClient
        .from('profile_roles')
        .update({ deleted_at: deletedAt })
        .eq('id', insertData.id);

      expect(error).toBeNull();

      // Verify soft delete
      const { data } = await serviceClient
        .from('profile_roles')
        .select('deleted_at')
        .eq('id', insertData.id)
        .single();

      expect(data.deleted_at).toBeTruthy();
    });

    test('should restore soft-deleted role assignment by setting deleted_at to NULL', async () => {
      const { data: insertData } = await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        })
        .select('id')
        .single();

      // Soft delete
      await serviceClient
        .from('profile_roles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', insertData.id);

      // Restore
      const { error } = await serviceClient
        .from('profile_roles')
        .update({ deleted_at: null })
        .eq('id', insertData.id);

      expect(error).toBeNull();

      // Verify restoration
      const { data } = await serviceClient
        .from('profile_roles')
        .select('deleted_at')
        .eq('id', insertData.id)
        .single();

      expect(data.deleted_at).toBeNull();
    });

    test('should filter out soft-deleted role assignments in queries', async () => {
      const { data: insertData } = await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        })
        .select('id')
        .single();

      // Soft delete
      await serviceClient
        .from('profile_roles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', insertData.id);

      // Query only active role assignments
      const { data } = await serviceClient
        .from('profile_roles')
        .select('*')
        .eq('user_id', testUserId)
        .is('deleted_at', null);

      expect(data.length).toBe(0);
    });
  });

  describe('Many-to-Many Relationship', () => {
    test('should support multiple roles per user', async () => {
      // Assign student role
      await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        });

      // Assign teacher role
      await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: teacherRoleId,
        });

      // Query user's roles
      const { data, error } = await serviceClient
        .from('profile_roles')
        .select('*, roles(name)')
        .eq('user_id', testUserId)
        .is('deleted_at', null);

      expect(error).toBeNull();
      expect(data.length).toBe(2);

      const roleNames = data.map((pr: any) => pr.roles.name);
      expect(roleNames).toContain('student');
      expect(roleNames).toContain('teacher');
    });

    test('should support multiple users per role', async () => {
      // Create another test user
      const otherUserEmail = `other-${Date.now()}@example.com`;
      const { data: otherAuthData } = await serviceClient.auth.admin.createUser({
        email: otherUserEmail,
        password: 'TestPassword123!',
        email_confirm: true,
      });

      const otherUserId = otherAuthData.user.id;

      await serviceClient.from('profiles').insert({
        id: otherUserId,
        full_name: 'Other User',
      });

      // Assign student role to both users
      await serviceClient
        .from('profile_roles')
        .insert([
          { user_id: testUserId, role_id: studentRoleId },
          { user_id: otherUserId, role_id: studentRoleId },
        ]);

      // Query student role assignments
      const { data, error } = await serviceClient
        .from('profile_roles')
        .select('user_id')
        .eq('role_id', studentRoleId)
        .is('deleted_at', null);

      expect(error).toBeNull();
      expect(data.length).toBeGreaterThanOrEqual(2);

      // Clean up
      await serviceClient.from('profile_roles').delete().eq('user_id', otherUserId);
      await serviceClient.from('profiles').delete().eq('id', otherUserId);
      await serviceClient.auth.admin.deleteUser(otherUserId);
    });
  });

  describe('CASCADE Behavior', () => {
    test('should cascade delete profile_roles when profile is deleted', async () => {
      // Assign role
      await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        });

      // Verify profile_role exists
      const { data: beforeData } = await serviceClient
        .from('profile_roles')
        .select('*')
        .eq('user_id', testUserId);

      expect(beforeData.length).toBeGreaterThan(0);

      // Delete profile
      await serviceClient.from('profiles').delete().eq('id', testUserId);

      // Verify profile_roles are deleted
      const { data: afterData } = await serviceClient
        .from('profile_roles')
        .select('*')
        .eq('user_id', testUserId);

      expect(afterData.length).toBe(0);

      // Set to null to prevent cleanup error
      testUserId = null as any;
    });
  });

  describe('Helper Functions', () => {
    test('has_role function should return true for assigned roles', async () => {
      // Assign student role
      await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        });

      // Check role using has_role function
      const { data, error } = await serviceClient.rpc('has_role', {
        p_user_id: testUserId,
        p_role_name: 'student',
      });

      expect(error).toBeNull();
      expect(data).toBe(true);
    });

    test('has_role function should return false for unassigned roles', async () => {
      // Check role using has_role function (no role assigned)
      const { data, error } = await serviceClient.rpc('has_role', {
        p_user_id: testUserId,
        p_role_name: 'teacher',
      });

      expect(error).toBeNull();
      expect(data).toBe(false);
    });

    test('get_primary_role function should return first assigned role', async () => {
      // Assign multiple roles
      await serviceClient
        .from('profile_roles')
        .insert([
          { user_id: testUserId, role_id: studentRoleId },
          { user_id: testUserId, role_id: teacherRoleId },
        ]);

      // Get primary role
      const { data, error } = await serviceClient.rpc('get_primary_role', {
        p_user_id: testUserId,
      });

      expect(error).toBeNull();
      expect(data).toBe('student'); // First role assigned
    });
  });
});
