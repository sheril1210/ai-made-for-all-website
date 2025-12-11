/**
 * Soft Delete Pattern Tests
 *
 * Cross-table tests for the soft delete pattern implementation.
 *
 * Story: 1.5 - Database Foundation
 * Epic: 01 - Project Initialization
 */

import { createClient } from '@supabase/supabase-js';

describe('Soft Delete Pattern - Cross-Table', () => {
  let serviceClient: any;
  let testUserId: string;
  let testUserEmail: string;

  beforeAll(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321';
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

    serviceClient = createClient(supabaseUrl, supabaseServiceKey);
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

  describe('Soft Delete Column Requirements', () => {
    test('profiles table should have deleted_at column', async () => {
      const { data, error } = await serviceClient
        .from('profiles')
        .select('deleted_at')
        .eq('id', testUserId)
        .single();

      expect(error).toBeNull();
      expect(data).toHaveProperty('deleted_at');
    });

    test('profile_roles table should have deleted_at column', async () => {
      // Get student role
      const { data: roleData } = await serviceClient
        .from('roles')
        .select('id')
        .eq('name', 'student')
        .single();

      // Insert profile_role
      const { data, error } = await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: roleData.id,
        })
        .select('deleted_at')
        .single();

      expect(error).toBeNull();
      expect(data).toHaveProperty('deleted_at');
    });

    test('roles table should NOT have deleted_at column (reference data)', async () => {
      const { data, error } = await serviceClient
        .from('roles')
        .select('*')
        .limit(1)
        .single();

      expect(error).toBeNull();
      expect(data).not.toHaveProperty('deleted_at');
    });
  });

  describe('Soft Delete Operations', () => {
    test('should soft delete by setting deleted_at to current timestamp', async () => {
      const beforeDelete = new Date();

      const { error } = await serviceClient
        .from('profiles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', testUserId);

      expect(error).toBeNull();

      const { data } = await serviceClient
        .from('profiles')
        .select('deleted_at')
        .eq('id', testUserId)
        .single();

      expect(data.deleted_at).toBeTruthy();
      const deletedAt = new Date(data.deleted_at);
      expect(deletedAt.getTime()).toBeGreaterThanOrEqual(beforeDelete.getTime());
      expect(deletedAt.getTime()).toBeLessThanOrEqual(Date.now());
    });

    test('should restore by setting deleted_at to NULL', async () => {
      // Soft delete
      await serviceClient
        .from('profiles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', testUserId);

      // Verify soft deleted
      const { data: deletedData } = await serviceClient
        .from('profiles')
        .select('deleted_at')
        .eq('id', testUserId)
        .single();

      expect(deletedData.deleted_at).toBeTruthy();

      // Restore
      await serviceClient
        .from('profiles')
        .update({ deleted_at: null })
        .eq('id', testUserId);

      // Verify restored
      const { data: restoredData } = await serviceClient
        .from('profiles')
        .select('deleted_at')
        .eq('id', testUserId)
        .single();

      expect(restoredData.deleted_at).toBeNull();
    });

    test('should allow multiple soft delete and restore cycles', async () => {
      for (let i = 0; i < 3; i++) {
        // Soft delete
        await serviceClient
          .from('profiles')
          .update({ deleted_at: new Date().toISOString() })
          .eq('id', testUserId);

        const { data: deletedData } = await serviceClient
          .from('profiles')
          .select('deleted_at')
          .eq('id', testUserId)
          .single();

        expect(deletedData.deleted_at).toBeTruthy();

        // Restore
        await serviceClient
          .from('profiles')
          .update({ deleted_at: null })
          .eq('id', testUserId);

        const { data: restoredData } = await serviceClient
          .from('profiles')
          .select('deleted_at')
          .eq('id', testUserId)
          .single();

        expect(restoredData.deleted_at).toBeNull();
      }
    });
  });

  describe('Query Filtering', () => {
    test('should filter active records with WHERE deleted_at IS NULL', async () => {
      // Create another user and soft delete it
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

      // Soft delete the other user
      await serviceClient
        .from('profiles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', otherUserId);

      // Query only active profiles
      const { data: activeProfiles } = await serviceClient
        .from('profiles')
        .select('id')
        .is('deleted_at', null);

      // Should include test user but not other user
      const ids = activeProfiles.map((p: any) => p.id);
      expect(ids).toContain(testUserId);
      expect(ids).not.toContain(otherUserId);

      // Clean up
      await serviceClient.from('profiles').delete().eq('id', otherUserId);
      await serviceClient.auth.admin.deleteUser(otherUserId);
    });

    test('should filter deleted records with WHERE deleted_at IS NOT NULL', async () => {
      // Soft delete test user
      await serviceClient
        .from('profiles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', testUserId);

      // Query only deleted profiles
      const { data: deletedProfiles } = await serviceClient
        .from('profiles')
        .select('id')
        .not('deleted_at', 'is', null);

      const ids = deletedProfiles.map((p: any) => p.id);
      expect(ids).toContain(testUserId);
    });

    test('should support date range queries on deleted_at', async () => {
      const deleteTime = new Date();

      // Soft delete
      await serviceClient
        .from('profiles')
        .update({ deleted_at: deleteTime.toISOString() })
        .eq('id', testUserId);

      // Query records deleted in the last hour
      const oneHourAgo = new Date(Date.now() - 3600000);
      const { data: recentlyDeleted } = await serviceClient
        .from('profiles')
        .select('id')
        .gte('deleted_at', oneHourAgo.toISOString());

      const ids = recentlyDeleted.map((p: any) => p.id);
      expect(ids).toContain(testUserId);
    });
  });

  describe('RLS Policy Integration', () => {
    test('profiles RLS should enforce deleted_at IS NULL', async () => {
      // Soft delete profile
      await serviceClient
        .from('profiles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', testUserId);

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

      // Try to read own profile (should fail due to soft delete)
      const { data, error } = await userClient
        .from('profiles')
        .select('*')
        .eq('id', testUserId)
        .single();

      expect(data).toBeNull();

      // Sign out
      await serviceClient.auth.signOut();
    });

    test('profile_roles RLS should enforce deleted_at IS NULL', async () => {
      // Get student role
      const { data: roleData } = await serviceClient
        .from('roles')
        .select('id')
        .eq('name', 'student')
        .single();

      // Assign and soft-delete role
      const { data: insertData } = await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: roleData.id,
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

      // Try to read own roles (should return empty due to soft delete)
      const { data, error } = await userClient
        .from('profile_roles')
        .select('*')
        .eq('user_id', testUserId);

      expect(error).toBeNull();
      expect(data.length).toBe(0);

      // Sign out
      await serviceClient.auth.signOut();
    });
  });

  describe('Compliance Requirements', () => {
    test('should maintain audit trail after soft delete', async () => {
      // Soft delete
      const deleteTime = new Date();
      await serviceClient
        .from('profiles')
        .update({ deleted_at: deleteTime.toISOString() })
        .eq('id', testUserId);

      // Verify record still exists with audit trail
      const { data } = await serviceClient
        .from('profiles')
        .select('id, created_at, updated_at, deleted_at')
        .eq('id', testUserId)
        .single();

      expect(data.id).toBe(testUserId);
      expect(data.created_at).toBeTruthy();
      expect(data.updated_at).toBeTruthy();
      expect(data.deleted_at).toBeTruthy();

      // Verify audit trail is complete
      const createdTime = new Date(data.created_at);
      const updatedTime = new Date(data.updated_at);
      const deletedTime = new Date(data.deleted_at);

      expect(deletedTime.getTime()).toBeGreaterThanOrEqual(createdTime.getTime());
      expect(deletedTime.getTime()).toBeGreaterThanOrEqual(updatedTime.getTime());
    });

    test('should preserve relationships after soft delete', async () => {
      // Get student role
      const { data: roleData } = await serviceClient
        .from('roles')
        .select('id')
        .eq('name', 'student')
        .single();

      // Assign role
      await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: roleData.id,
        });

      // Soft delete profile
      await serviceClient
        .from('profiles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', testUserId);

      // Verify profile_roles still reference the soft-deleted profile
      const { data } = await serviceClient
        .from('profile_roles')
        .select('user_id, profiles(id, deleted_at)')
        .eq('user_id', testUserId);

      expect(data.length).toBeGreaterThan(0);
      expect(data[0].profiles.id).toBe(testUserId);
      expect(data[0].profiles.deleted_at).toBeTruthy();
    });

    test('should support compliance queries for deleted data', async () => {
      // Soft delete
      const deleteTime = new Date();
      await serviceClient
        .from('profiles')
        .update({ deleted_at: deleteTime.toISOString() })
        .eq('id', testUserId);

      // Compliance query: Find all records deleted in a date range
      const startDate = new Date(Date.now() - 86400000); // 24 hours ago
      const endDate = new Date(Date.now() + 3600000); // 1 hour from now

      const { data } = await serviceClient
        .from('profiles')
        .select('id, full_name, deleted_at')
        .gte('deleted_at', startDate.toISOString())
        .lte('deleted_at', endDate.toISOString());

      const ids = data.map((p: any) => p.id);
      expect(ids).toContain(testUserId);
    });
  });

  describe('Documentation Compliance', () => {
    test('should follow documented soft delete pattern', async () => {
      // Pattern: UPDATE profiles SET deleted_at = now() WHERE id = <id>;
      const { error } = await serviceClient
        .from('profiles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', testUserId);

      expect(error).toBeNull();

      // Verify deletion
      const { data } = await serviceClient
        .from('profiles')
        .select('deleted_at')
        .eq('id', testUserId)
        .single();

      expect(data.deleted_at).toBeTruthy();
    });

    test('should follow documented restore pattern', async () => {
      // Soft delete first
      await serviceClient
        .from('profiles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', testUserId);

      // Pattern: UPDATE profiles SET deleted_at = NULL WHERE id = <id>;
      const { error } = await serviceClient
        .from('profiles')
        .update({ deleted_at: null })
        .eq('id', testUserId);

      expect(error).toBeNull();

      // Verify restoration
      const { data } = await serviceClient
        .from('profiles')
        .select('deleted_at')
        .eq('id', testUserId)
        .single();

      expect(data.deleted_at).toBeNull();
    });

    test('should follow documented active records query pattern', async () => {
      // Pattern: SELECT * FROM profiles WHERE deleted_at IS NULL;
      const { data, error } = await serviceClient
        .from('profiles')
        .select('*')
        .is('deleted_at', null);

      expect(error).toBeNull();

      const activeProfile = data.find((p: any) => p.id === testUserId);
      expect(activeProfile).toBeTruthy();
      expect(activeProfile.deleted_at).toBeNull();
    });
  });
});
