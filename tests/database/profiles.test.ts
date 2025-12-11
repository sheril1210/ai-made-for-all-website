/**
 * Profiles Table Tests
 *
 * Tests for the profiles table schema, RLS policies, and soft delete pattern.
 *
 * Story: 1.5 - Database Foundation
 * Epic: 01 - Project Initialization
 */

import { createClient } from '@supabase/supabase-js';

describe('Profiles Table - Schema and RLS', () => {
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
        avatar_url: 'https://example.com/avatar.jpg',
      });

    if (profileError) {
      throw new Error(`Failed to create profile: ${profileError.message}`);
    }
  });

  afterEach(async () => {
    // Clean up: delete profile and user
    if (testUserId) {
      await serviceClient.from('profiles').delete().eq('id', testUserId);
      await serviceClient.auth.admin.deleteUser(testUserId);
    }
  });

  describe('Schema Validation', () => {
    test('should have required columns', async () => {
      const { data, error } = await serviceClient
        .from('profiles')
        .select('id, full_name, avatar_url, created_at, updated_at, deleted_at')
        .eq('id', testUserId)
        .single();

      expect(error).toBeNull();
      expect(data).toHaveProperty('id');
      expect(data).toHaveProperty('full_name');
      expect(data).toHaveProperty('avatar_url');
      expect(data).toHaveProperty('created_at');
      expect(data).toHaveProperty('updated_at');
      expect(data).toHaveProperty('deleted_at');
    });

    test('should have id as primary key referencing auth.users', async () => {
      const { data, error } = await serviceClient
        .from('profiles')
        .select('id')
        .eq('id', testUserId)
        .single();

      expect(error).toBeNull();
      expect(data.id).toBe(testUserId);
    });

    test('should have nullable full_name', async () => {
      const { error } = await serviceClient
        .from('profiles')
        .update({ full_name: null })
        .eq('id', testUserId);

      expect(error).toBeNull();
    });

    test('should have nullable avatar_url', async () => {
      const { error } = await serviceClient
        .from('profiles')
        .update({ avatar_url: null })
        .eq('id', testUserId);

      expect(error).toBeNull();
    });

    test('should have created_at with default timestamp', async () => {
      const { data, error } = await serviceClient
        .from('profiles')
        .select('created_at')
        .eq('id', testUserId)
        .single();

      expect(error).toBeNull();
      expect(data.created_at).toBeTruthy();
      expect(new Date(data.created_at).getTime()).toBeLessThanOrEqual(Date.now());
    });

    test('should have updated_at with default timestamp', async () => {
      const { data, error } = await serviceClient
        .from('profiles')
        .select('updated_at')
        .eq('id', testUserId)
        .single();

      expect(error).toBeNull();
      expect(data.updated_at).toBeTruthy();
      expect(new Date(data.updated_at).getTime()).toBeLessThanOrEqual(Date.now());
    });

    test('should have deleted_at defaulting to NULL', async () => {
      const { data, error } = await serviceClient
        .from('profiles')
        .select('deleted_at')
        .eq('id', testUserId)
        .single();

      expect(error).toBeNull();
      expect(data.deleted_at).toBeNull();
    });
  });

  describe('RLS Policies', () => {
    test('should allow users to read their own profile', async () => {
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
        .from('profiles')
        .select('*')
        .eq('id', testUserId)
        .single();

      expect(error).toBeNull();
      expect(data.id).toBe(testUserId);

      // Sign out
      await serviceClient.auth.signOut();
    });

    test('should allow users to update their own profile', async () => {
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

      const { error } = await userClient
        .from('profiles')
        .update({ full_name: 'Updated Name' })
        .eq('id', testUserId);

      expect(error).toBeNull();

      // Verify update
      const { data } = await serviceClient
        .from('profiles')
        .select('full_name')
        .eq('id', testUserId)
        .single();

      expect(data.full_name).toBe('Updated Name');

      // Sign out
      await serviceClient.auth.signOut();
    });

    test('should not allow users to read other profiles', async () => {
      // Create another test user
      const otherUserEmail = `other-${Date.now()}@example.com`;
      const { data: otherAuthData } = await serviceClient.auth.admin.createUser({
        email: otherUserEmail,
        password: 'TestPassword123!',
        email_confirm: true,
      });

      const otherUserId = otherAuthData.user.id;

      await serviceClient
        .from('profiles')
        .insert({
          id: otherUserId,
          full_name: 'Other User',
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

      // Try to read other user's profile
      const { data, error } = await userClient
        .from('profiles')
        .select('*')
        .eq('id', otherUserId)
        .single();

      // Should return no rows due to RLS
      expect(data).toBeNull();

      // Clean up
      await serviceClient.from('profiles').delete().eq('id', otherUserId);
      await serviceClient.auth.admin.deleteUser(otherUserId);
      await serviceClient.auth.signOut();
    });

    test('should not allow users to read soft-deleted profiles', async () => {
      // Soft delete the profile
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

      const { data, error } = await userClient
        .from('profiles')
        .select('*')
        .eq('id', testUserId)
        .single();

      // Should return no rows due to RLS (deleted_at IS NULL check)
      expect(data).toBeNull();

      // Sign out
      await serviceClient.auth.signOut();
    });

    test('should allow service role to manage all profiles', async () => {
      const { data, error } = await serviceClient
        .from('profiles')
        .select('*')
        .eq('id', testUserId)
        .single();

      expect(error).toBeNull();
      expect(data.id).toBe(testUserId);
    });
  });

  describe('Soft Delete Pattern', () => {
    test('should soft delete a profile by setting deleted_at', async () => {
      const deletedAt = new Date().toISOString();

      const { error } = await serviceClient
        .from('profiles')
        .update({ deleted_at: deletedAt })
        .eq('id', testUserId);

      expect(error).toBeNull();

      // Verify soft delete
      const { data } = await serviceClient
        .from('profiles')
        .select('deleted_at')
        .eq('id', testUserId)
        .single();

      expect(data.deleted_at).toBeTruthy();
    });

    test('should restore soft-deleted profile by setting deleted_at to NULL', async () => {
      // Soft delete
      await serviceClient
        .from('profiles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', testUserId);

      // Restore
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

    test('should filter out soft-deleted profiles in queries', async () => {
      // Soft delete
      await serviceClient
        .from('profiles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', testUserId);

      // Query only active profiles
      const { data } = await serviceClient
        .from('profiles')
        .select('*')
        .is('deleted_at', null);

      const deletedProfile = data?.find((p: any) => p.id === testUserId);
      expect(deletedProfile).toBeUndefined();
    });
  });

  describe('Triggers', () => {
    test('should auto-update updated_at on profile update', async () => {
      // Get initial updated_at
      const { data: initialData } = await serviceClient
        .from('profiles')
        .select('updated_at')
        .eq('id', testUserId)
        .single();

      const initialUpdatedAt = initialData.updated_at;

      // Wait a bit to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Update profile
      await serviceClient
        .from('profiles')
        .update({ full_name: 'Updated Name' })
        .eq('id', testUserId);

      // Get new updated_at
      const { data: updatedData } = await serviceClient
        .from('profiles')
        .select('updated_at')
        .eq('id', testUserId)
        .single();

      const newUpdatedAt = updatedData.updated_at;

      // Verify updated_at changed
      expect(new Date(newUpdatedAt).getTime()).toBeGreaterThan(
        new Date(initialUpdatedAt).getTime()
      );
    });
  });

  describe('CASCADE Behavior', () => {
    test('should cascade delete profile when auth.user is deleted', async () => {
      // Verify profile exists
      const { data: beforeData } = await serviceClient
        .from('profiles')
        .select('id')
        .eq('id', testUserId)
        .single();

      expect(beforeData.id).toBe(testUserId);

      // Delete auth user (should cascade to profile)
      await serviceClient.auth.admin.deleteUser(testUserId);

      // Verify profile is deleted
      const { data: afterData } = await serviceClient
        .from('profiles')
        .select('id')
        .eq('id', testUserId)
        .single();

      expect(afterData).toBeNull();

      // Set to null to prevent cleanup error
      testUserId = null as any;
    });
  });
});
