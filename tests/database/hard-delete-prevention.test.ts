/**
 * Layer 5: Hard Delete Prevention Triggers Tests
 *
 * Tests for database-level triggers that prevent physical deletion
 * and automatically convert DELETE operations to soft deletes.
 *
 * Story: 1.5 - Database Foundation (Layer 5 Enforcement)
 * Epic: 01 - Project Initialization
 */

import { createClient } from '@supabase/supabase-js';

describe('Layer 5: Hard Delete Prevention Triggers', () => {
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
    // Clean up: hard delete (which will be converted to soft delete by trigger)
    if (testUserId) {
      // Manually restore and then hard delete for cleanup
      await serviceClient
        .from('profiles')
        .update({ deleted_at: null })
        .eq('id', testUserId);

      // Use service role to bypass trigger for cleanup
      // In production, triggers should always be active
      await serviceClient.from('profiles').delete().eq('id', testUserId);
      await serviceClient.auth.admin.deleteUser(testUserId);
    }
  });

  describe('Profiles Table - Hard Delete Prevention', () => {
    test('should intercept DELETE and convert to soft delete', async () => {
      // Verify profile exists and is active
      const { data: beforeData } = await serviceClient
        .from('profiles')
        .select('id, deleted_at')
        .eq('id', testUserId)
        .single();

      expect(beforeData.id).toBe(testUserId);
      expect(beforeData.deleted_at).toBeNull();

      // Attempt hard delete
      const { error: deleteError } = await serviceClient
        .from('profiles')
        .delete()
        .eq('id', testUserId);

      // Delete operation should succeed (no error)
      expect(deleteError).toBeNull();

      // Verify record still exists but is soft-deleted
      const { data: afterData } = await serviceClient
        .from('profiles')
        .select('id, deleted_at')
        .eq('id', testUserId)
        .single();

      expect(afterData).toBeTruthy();
      expect(afterData.id).toBe(testUserId);
      expect(afterData.deleted_at).toBeTruthy();

      // Verify deleted_at is recent (within last 5 seconds)
      const deletedTime = new Date(afterData.deleted_at);
      const now = new Date();
      const timeDiff = now.getTime() - deletedTime.getTime();
      expect(timeDiff).toBeLessThan(5000);
    });

    test('should make physical deletion impossible', async () => {
      // Attempt hard delete
      await serviceClient.from('profiles').delete().eq('id', testUserId);

      // Count profiles with this ID (should still be 1)
      const { data, error } = await serviceClient
        .from('profiles')
        .select('id', { count: 'exact' })
        .eq('id', testUserId);

      expect(error).toBeNull();
      expect(data.length).toBe(1);
    });

    test('should set deleted_at to current timestamp on DELETE', async () => {
      const beforeDelete = new Date();

      // Attempt hard delete
      await serviceClient.from('profiles').delete().eq('id', testUserId);

      const afterDelete = new Date();

      // Check deleted_at
      const { data } = await serviceClient
        .from('profiles')
        .select('deleted_at')
        .eq('id', testUserId)
        .single();

      const deletedAt = new Date(data.deleted_at);
      expect(deletedAt.getTime()).toBeGreaterThanOrEqual(beforeDelete.getTime());
      expect(deletedAt.getTime()).toBeLessThanOrEqual(afterDelete.getTime());
    });

    test('should handle multiple DELETE attempts idempotently', async () => {
      // First DELETE
      await serviceClient.from('profiles').delete().eq('id', testUserId);

      const { data: firstDelete } = await serviceClient
        .from('profiles')
        .select('deleted_at')
        .eq('id', testUserId)
        .single();

      const firstDeletedAt = firstDelete.deleted_at;
      expect(firstDeletedAt).toBeTruthy();

      // Wait a bit
      await new Promise(resolve => setTimeout(resolve, 100));

      // Second DELETE (should update deleted_at)
      await serviceClient.from('profiles').delete().eq('id', testUserId);

      const { data: secondDelete } = await serviceClient
        .from('profiles')
        .select('deleted_at')
        .eq('id', testUserId)
        .single();

      // Record still exists
      expect(secondDelete).toBeTruthy();
      expect(secondDelete.deleted_at).toBeTruthy();

      // deleted_at should be updated (later timestamp)
      const secondDeletedAt = new Date(secondDelete.deleted_at);
      const firstDeletedAtTime = new Date(firstDeletedAt);
      expect(secondDeletedAt.getTime()).toBeGreaterThanOrEqual(firstDeletedAtTime.getTime());
    });

    test('should preserve all other fields during DELETE', async () => {
      const originalFullName = 'Test User';
      const originalAvatarUrl = 'https://example.com/avatar.jpg';

      // Update profile with specific values
      await serviceClient
        .from('profiles')
        .update({
          full_name: originalFullName,
          avatar_url: originalAvatarUrl,
        })
        .eq('id', testUserId);

      // Attempt hard delete
      await serviceClient.from('profiles').delete().eq('id', testUserId);

      // Verify all fields are preserved
      const { data } = await serviceClient
        .from('profiles')
        .select('id, full_name, avatar_url, created_at, updated_at, deleted_at')
        .eq('id', testUserId)
        .single();

      expect(data.id).toBe(testUserId);
      expect(data.full_name).toBe(originalFullName);
      expect(data.avatar_url).toBe(originalAvatarUrl);
      expect(data.created_at).toBeTruthy();
      expect(data.updated_at).toBeTruthy();
      expect(data.deleted_at).toBeTruthy();
    });
  });

  describe('Profile Roles Table - Hard Delete Prevention', () => {
    let profileRoleId: string;
    let studentRoleId: string;

    beforeEach(async () => {
      // Get student role
      const { data: roleData } = await serviceClient
        .from('roles')
        .select('id')
        .eq('name', 'student')
        .single();

      studentRoleId = roleData.id;

      // Create profile_role
      const { data: prData } = await serviceClient
        .from('profile_roles')
        .insert({
          user_id: testUserId,
          role_id: studentRoleId,
        })
        .select('id')
        .single();

      profileRoleId = prData.id;
    });

    test('should intercept DELETE and convert to soft delete', async () => {
      // Verify profile_role exists and is active
      const { data: beforeData } = await serviceClient
        .from('profile_roles')
        .select('id, deleted_at')
        .eq('id', profileRoleId)
        .single();

      expect(beforeData.id).toBe(profileRoleId);
      expect(beforeData.deleted_at).toBeNull();

      // Attempt hard delete
      const { error: deleteError } = await serviceClient
        .from('profile_roles')
        .delete()
        .eq('id', profileRoleId);

      expect(deleteError).toBeNull();

      // Verify record still exists but is soft-deleted
      const { data: afterData } = await serviceClient
        .from('profile_roles')
        .select('id, deleted_at')
        .eq('id', profileRoleId)
        .single();

      expect(afterData).toBeTruthy();
      expect(afterData.id).toBe(profileRoleId);
      expect(afterData.deleted_at).toBeTruthy();
    });

    test('should make physical deletion impossible', async () => {
      // Attempt hard delete
      await serviceClient.from('profile_roles').delete().eq('id', profileRoleId);

      // Count profile_roles with this ID (should still be 1)
      const { data, error } = await serviceClient
        .from('profile_roles')
        .select('id', { count: 'exact' })
        .eq('id', profileRoleId);

      expect(error).toBeNull();
      expect(data.length).toBe(1);
    });

    test('should preserve foreign key relationships during DELETE', async () => {
      // Attempt hard delete
      await serviceClient.from('profile_roles').delete().eq('id', profileRoleId);

      // Verify relationships are preserved
      const { data } = await serviceClient
        .from('profile_roles')
        .select('id, user_id, role_id, deleted_at')
        .eq('id', profileRoleId)
        .single();

      expect(data.user_id).toBe(testUserId);
      expect(data.role_id).toBe(studentRoleId);
      expect(data.deleted_at).toBeTruthy();
    });
  });

  describe('Trigger Function Verification', () => {
    test('prevent_hard_delete function should exist', async () => {
      // Query for the function in pg_proc
      // Note: This requires direct database access which may not be available via Supabase client
      // In a real scenario, we'd verify this through a database admin tool

      // Instead, we verify the function works by testing the trigger behavior
      await serviceClient.from('profiles').delete().eq('id', testUserId);

      const { data } = await serviceClient
        .from('profiles')
        .select('deleted_at')
        .eq('id', testUserId)
        .single();

      expect(data.deleted_at).toBeTruthy();
    });

    test('trigger should be BEFORE DELETE', async () => {
      // Verify trigger executes before DELETE (prevents actual deletion)
      await serviceClient.from('profiles').delete().eq('id', testUserId);

      // If trigger is BEFORE DELETE, record will still exist
      const { data, error } = await serviceClient
        .from('profiles')
        .select('id')
        .eq('id', testUserId)
        .single();

      expect(error).toBeNull();
      expect(data.id).toBe(testUserId);
    });

    test('trigger should execute FOR EACH ROW', async () => {
      // Create multiple test profiles
      const testUsers = [];

      for (let i = 0; i < 3; i++) {
        const email = `batch-test-${Date.now()}-${i}@example.com`;
        const { data: authData } = await serviceClient.auth.admin.createUser({
          email,
          password: 'TestPassword123!',
          email_confirm: true,
        });

        const userId = authData.user.id;
        testUsers.push(userId);

        await serviceClient.from('profiles').insert({
          id: userId,
          full_name: `Batch User ${i}`,
        });
      }

      // Attempt to delete all test profiles
      await serviceClient.from('profiles').delete().in('id', testUsers);

      // Verify all profiles are soft-deleted (not physically deleted)
      const { data } = await serviceClient
        .from('profiles')
        .select('id, deleted_at')
        .in('id', testUsers);

      expect(data.length).toBe(3);
      data.forEach((profile: any) => {
        expect(profile.deleted_at).toBeTruthy();
      });

      // Clean up
      for (const userId of testUsers) {
        await serviceClient
          .from('profiles')
          .update({ deleted_at: null })
          .eq('id', userId);
        await serviceClient.from('profiles').delete().eq('id', userId);
        await serviceClient.auth.admin.deleteUser(userId);
      }
    });
  });

  describe('Compliance and Security', () => {
    test('should prevent data loss from accidental DELETE queries', async () => {
      // Simulate accidental DELETE
      const { error } = await serviceClient
        .from('profiles')
        .delete()
        .eq('id', testUserId);

      expect(error).toBeNull();

      // Data should still be recoverable
      const { data } = await serviceClient
        .from('profiles')
        .select('*')
        .eq('id', testUserId)
        .single();

      expect(data).toBeTruthy();
      expect(data.id).toBe(testUserId);
      expect(data.deleted_at).toBeTruthy();

      // Should be restorable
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
    });

    test('should enforce COPPA/FERPA compliance at database level', async () => {
      // Even with service role, DELETE should be converted to soft delete
      await serviceClient.from('profiles').delete().eq('id', testUserId);

      // Record must remain for compliance
      const { data, error } = await serviceClient
        .from('profiles')
        .select('*')
        .eq('id', testUserId)
        .single();

      expect(error).toBeNull();
      expect(data).toBeTruthy();
      expect(data.deleted_at).toBeTruthy();
    });

    test('should maintain audit trail through DELETE operations', async () => {
      // Get initial timestamps
      const { data: beforeData } = await serviceClient
        .from('profiles')
        .select('created_at, updated_at')
        .eq('id', testUserId)
        .single();

      // Attempt hard delete
      await serviceClient.from('profiles').delete().eq('id', testUserId);

      // Verify audit trail is preserved
      const { data: afterData } = await serviceClient
        .from('profiles')
        .select('created_at, updated_at, deleted_at')
        .eq('id', testUserId)
        .single();

      expect(afterData.created_at).toBe(beforeData.created_at);
      expect(afterData.updated_at).toBeTruthy();
      expect(afterData.deleted_at).toBeTruthy();

      // Verify logical sequence: created <= updated <= deleted
      const createdTime = new Date(afterData.created_at).getTime();
      const updatedTime = new Date(afterData.updated_at).getTime();
      const deletedTime = new Date(afterData.deleted_at).getTime();

      expect(updatedTime).toBeGreaterThanOrEqual(createdTime);
      expect(deletedTime).toBeGreaterThanOrEqual(updatedTime);
    });
  });

  describe('Edge Cases', () => {
    test('should handle DELETE with no matching rows', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';

      // DELETE with non-existent ID should not error
      const { error } = await serviceClient
        .from('profiles')
        .delete()
        .eq('id', fakeId);

      expect(error).toBeNull();
    });

    test('should handle DELETE with complex WHERE clauses', async () => {
      // Create multiple profiles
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

      // DELETE with complex WHERE
      await serviceClient
        .from('profiles')
        .delete()
        .or(`id.eq.${testUserId},id.eq.${otherUserId}`);

      // Both should be soft-deleted
      const { data } = await serviceClient
        .from('profiles')
        .select('id, deleted_at')
        .in('id', [testUserId, otherUserId]);

      expect(data.length).toBe(2);
      data.forEach((profile: any) => {
        expect(profile.deleted_at).toBeTruthy();
      });

      // Clean up
      await serviceClient
        .from('profiles')
        .update({ deleted_at: null })
        .eq('id', otherUserId);
      await serviceClient.from('profiles').delete().eq('id', otherUserId);
      await serviceClient.auth.admin.deleteUser(otherUserId);
    });

    test('should handle consecutive DELETE and restore operations', async () => {
      // DELETE
      await serviceClient.from('profiles').delete().eq('id', testUserId);

      const { data: deleted } = await serviceClient
        .from('profiles')
        .select('deleted_at')
        .eq('id', testUserId)
        .single();

      expect(deleted.deleted_at).toBeTruthy();

      // Restore
      await serviceClient
        .from('profiles')
        .update({ deleted_at: null })
        .eq('id', testUserId);

      const { data: restored } = await serviceClient
        .from('profiles')
        .select('deleted_at')
        .eq('id', testUserId)
        .single();

      expect(restored.deleted_at).toBeNull();

      // DELETE again
      await serviceClient.from('profiles').delete().eq('id', testUserId);

      const { data: deletedAgain } = await serviceClient
        .from('profiles')
        .select('deleted_at')
        .eq('id', testUserId)
        .single();

      expect(deletedAgain.deleted_at).toBeTruthy();
    });
  });
});
