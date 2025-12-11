/**
 * Database Test Setup
 *
 * This module provides utilities for testing Supabase database operations,
 * including schema validation, RLS policies, and soft delete patterns.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Types for test data
export interface TestUser {
  id: string;
  email: string;
  password: string;
}

export interface TestProfile {
  id: string;
  full_name?: string;
  avatar_url?: string;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface TestRole {
  id: string;
  name: string;
  created_at?: string;
}

export interface TestProfileRole {
  id: string;
  user_id: string;
  role_id: string;
  created_at?: string;
  deleted_at?: string | null;
}

/**
 * Get Supabase client for testing
 * Uses environment variables for configuration
 */
export function getTestClient(): SupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || 'http://localhost:54321';
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || 'test-key';

  return createClient(supabaseUrl, supabaseKey);
}

/**
 * Get authenticated Supabase client for a specific user
 * This is used for testing RLS policies
 */
export async function getAuthenticatedClient(email: string, password: string): Promise<SupabaseClient> {
  const client = getTestClient();

  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw new Error(`Failed to authenticate test user: ${error.message}`);
  }

  return client;
}

/**
 * Create a test user with authentication
 */
export async function createTestUser(
  email: string,
  password: string,
  fullName?: string
): Promise<{ user: any; profile: TestProfile }> {
  const client = getTestClient();

  // Sign up user
  const { data: authData, error: authError } = await client.auth.signUp({
    email,
    password,
  });

  if (authError) {
    throw new Error(`Failed to create test user: ${authError.message}`);
  }

  if (!authData.user) {
    throw new Error('User creation failed: no user returned');
  }

  // Create profile
  const { data: profileData, error: profileError } = await client
    .from('profiles')
    .insert({
      id: authData.user.id,
      full_name: fullName,
    })
    .select()
    .single();

  if (profileError) {
    throw new Error(`Failed to create profile: ${profileError.message}`);
  }

  return {
    user: authData.user,
    profile: profileData as TestProfile,
  };
}

/**
 * Assign a role to a user
 */
export async function assignRoleToUser(
  userId: string,
  roleName: string
): Promise<TestProfileRole> {
  const client = getTestClient();

  // Get role ID
  const { data: roleData, error: roleError } = await client
    .from('roles')
    .select('id')
    .eq('name', roleName)
    .single();

  if (roleError) {
    throw new Error(`Failed to find role: ${roleError.message}`);
  }

  // Assign role
  const { data: profileRoleData, error: profileRoleError } = await client
    .from('profile_roles')
    .insert({
      user_id: userId,
      role_id: roleData.id,
    })
    .select()
    .single();

  if (profileRoleError) {
    throw new Error(`Failed to assign role: ${profileRoleError.message}`);
  }

  return profileRoleData as TestProfileRole;
}

/**
 * Soft delete a record
 */
export async function softDeleteRecord(
  table: string,
  id: string
): Promise<void> {
  const client = getTestClient();

  const { error } = await client
    .from(table)
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to soft delete record: ${error.message}`);
  }
}

/**
 * Restore a soft-deleted record
 */
export async function restoreSoftDeletedRecord(
  table: string,
  id: string
): Promise<void> {
  const client = getTestClient();

  const { error } = await client
    .from(table)
    .update({ deleted_at: null })
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to restore record: ${error.message}`);
  }
}

/**
 * Clean up test data
 */
export async function cleanupTestData(userIds: string[]): Promise<void> {
  const client = getTestClient();

  // Hard delete (will be converted to soft delete by trigger)
  for (const userId of userIds) {
    // Delete profile_roles
    await client.from('profile_roles').delete().eq('user_id', userId);

    // Delete profile
    await client.from('profiles').delete().eq('id', userId);

    // Delete auth user (this cascades)
    await client.auth.admin.deleteUser(userId);
  }
}

/**
 * Execute raw SQL query (requires service role)
 */
export async function executeRawSQL(sql: string): Promise<any> {
  const client = getTestClient();

  const { data, error } = await client.rpc('exec_sql', { query: sql });

  if (error) {
    throw new Error(`SQL execution failed: ${error.message}`);
  }

  return data;
}

/**
 * Check if a table exists
 */
export async function tableExists(tableName: string): Promise<boolean> {
  const client = getTestClient();

  try {
    const { error } = await client.from(tableName).select('*').limit(0);
    return !error;
  } catch {
    return false;
  }
}

/**
 * Check if a column exists in a table
 */
export async function columnExists(
  tableName: string,
  columnName: string
): Promise<boolean> {
  const client = getTestClient();

  try {
    const { data, error } = await client
      .from(tableName)
      .select(columnName)
      .limit(0);
    return !error;
  } catch {
    return false;
  }
}

/**
 * Wait for a condition to be true (useful for async operations)
 */
export async function waitFor(
  condition: () => Promise<boolean>,
  timeout: number = 5000,
  interval: number = 100
): Promise<void> {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    if (await condition()) {
      return;
    }
    await new Promise(resolve => setTimeout(resolve, interval));
  }

  throw new Error('Timeout waiting for condition');
}
