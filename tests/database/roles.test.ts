/**
 * Roles Table Tests
 *
 * Tests for the roles table schema, RLS policies, and seeded data.
 *
 * Story: 1.5 - Database Foundation
 * Epic: 01 - Project Initialization
 */

import { createClient } from '@supabase/supabase-js';

describe('Roles Table - Schema and RLS', () => {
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
  });

  afterEach(async () => {
    // Clean up: delete user
    if (testUserId) {
      await serviceClient.auth.admin.deleteUser(testUserId);
    }
  });

  describe('Schema Validation', () => {
    test('should have required columns', async () => {
      const { data, error } = await serviceClient
        .from('roles')
        .select('id, name, created_at')
        .limit(1)
        .single();

      expect(error).toBeNull();
      expect(data).toHaveProperty('id');
      expect(data).toHaveProperty('name');
      expect(data).toHaveProperty('created_at');
    });

    test('should have id as UUID primary key', async () => {
      const { data, error } = await serviceClient
        .from('roles')
        .select('id')
        .limit(1)
        .single();

      expect(error).toBeNull();
      expect(data.id).toBeTruthy();
      // UUID format validation
      expect(data.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    });

    test('should have unique name constraint', async () => {
      // Try to insert duplicate role name
      const { error } = await serviceClient
        .from('roles')
        .insert({ name: 'student' });

      expect(error).toBeTruthy();
      expect(error.message).toContain('duplicate');
    });

    test('should have created_at with default timestamp', async () => {
      const { data, error } = await serviceClient
        .from('roles')
        .select('created_at')
        .limit(1)
        .single();

      expect(error).toBeNull();
      expect(data.created_at).toBeTruthy();
      expect(new Date(data.created_at).getTime()).toBeLessThanOrEqual(Date.now());
    });

    test('should enforce CHECK constraint for valid role names', async () => {
      // Try to insert invalid role name
      const { error } = await serviceClient
        .from('roles')
        .insert({ name: 'invalid_role' });

      expect(error).toBeTruthy();
      expect(error.message).toContain('check');
    });
  });

  describe('Seeded Data', () => {
    test('should have student role', async () => {
      const { data, error } = await serviceClient
        .from('roles')
        .select('name')
        .eq('name', 'student')
        .single();

      expect(error).toBeNull();
      expect(data.name).toBe('student');
    });

    test('should have teacher role', async () => {
      const { data, error } = await serviceClient
        .from('roles')
        .select('name')
        .eq('name', 'teacher')
        .single();

      expect(error).toBeNull();
      expect(data.name).toBe('teacher');
    });

    test('should have parent role', async () => {
      const { data, error } = await serviceClient
        .from('roles')
        .select('name')
        .eq('name', 'parent')
        .single();

      expect(error).toBeNull();
      expect(data.name).toBe('parent');
    });

    test('should have professional role', async () => {
      const { data, error } = await serviceClient
        .from('roles')
        .select('name')
        .eq('name', 'professional')
        .single();

      expect(error).toBeNull();
      expect(data.name).toBe('professional');
    });

    test('should have exactly 4 or 5 roles (including optional admin)', async () => {
      const { data, error } = await serviceClient
        .from('roles')
        .select('name');

      expect(error).toBeNull();
      expect(data.length).toBeGreaterThanOrEqual(4);
      expect(data.length).toBeLessThanOrEqual(5);
    });
  });

  describe('RLS Policies', () => {
    test('should allow authenticated users to read roles', async () => {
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
        .from('roles')
        .select('*');

      expect(error).toBeNull();
      expect(data.length).toBeGreaterThan(0);

      // Sign out
      await serviceClient.auth.signOut();
    });

    test('should not allow authenticated users to insert roles', async () => {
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

      const { error } = await userClient
        .from('roles')
        .insert({ name: 'test_role' });

      expect(error).toBeTruthy();

      // Sign out
      await serviceClient.auth.signOut();
    });

    test('should not allow authenticated users to update roles', async () => {
      // Get a role to try to update
      const { data: roleData } = await serviceClient
        .from('roles')
        .select('id')
        .limit(1)
        .single();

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

      const { error } = await userClient
        .from('roles')
        .update({ name: 'modified_role' })
        .eq('id', roleData.id);

      expect(error).toBeTruthy();

      // Sign out
      await serviceClient.auth.signOut();
    });

    test('should not allow authenticated users to delete roles', async () => {
      // Get a role to try to delete
      const { data: roleData } = await serviceClient
        .from('roles')
        .select('id')
        .limit(1)
        .single();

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

      const { error } = await userClient
        .from('roles')
        .delete()
        .eq('id', roleData.id);

      expect(error).toBeTruthy();

      // Sign out
      await serviceClient.auth.signOut();
    });

    test('should allow service role to manage roles', async () => {
      // Service role can read
      const { data: readData, error: readError } = await serviceClient
        .from('roles')
        .select('*');

      expect(readError).toBeNull();
      expect(readData.length).toBeGreaterThan(0);

      // Note: We don't test insert/update/delete for existing roles
      // to avoid modifying the seeded data
    });
  });

  describe('Reference Data Pattern', () => {
    test('should be read-only for application users', async () => {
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

      // Can read
      const { error: readError } = await userClient
        .from('roles')
        .select('*');

      expect(readError).toBeNull();

      // Cannot insert
      const { error: insertError } = await userClient
        .from('roles')
        .insert({ name: 'test_role' });

      expect(insertError).toBeTruthy();

      // Sign out
      await serviceClient.auth.signOut();
    });

    test('should maintain referential integrity', async () => {
      const { data, error } = await serviceClient
        .from('roles')
        .select('id, name');

      expect(error).toBeNull();

      // All roles should have valid IDs
      data.forEach((role: any) => {
        expect(role.id).toBeTruthy();
        expect(role.name).toBeTruthy();
      });
    });
  });
});
