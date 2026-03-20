/**
 * Server-side authentication utilities (Story 2.1)
 * Provides getUser and getSession for server components and API routes
 */

import { createRouteHandlerClient, createServerComponentClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import type { AuthError, User, Session } from '@supabase/supabase-js';

export interface UserResult {
  data: {
    user: User | null;
  };
  error: AuthError | null;
}

export interface SessionResult {
  data: {
    session: Session | null;
  };
  error: AuthError | null;
}

// Export for API route handlers and others who need it
export async function createServerClient() {
  // Story 11.2: Support for static builds and pre-rendering
  // Avoid calling cookies() during build time as it will throw
  try {
    const cookieStore = await cookies();
    return createRouteHandlerClient(cookieStore);
  } catch (e) {
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      console.log('[Build] createServerClient called during build phase, returning mock client');
    }
    throw e;
  }
}

/**
 * Get the current authenticated user (server-side)
 * Can be used in Server Components, Server Actions, and API routes
 * @returns UserResult with user data or error
 */
export async function getUser(): Promise<UserResult> {
  const supabase = createServerComponentClient(await cookies());
  const result = await supabase.auth.getUser();

  return {
    data: {
      user: result.data.user,
    },
    error: result.error,
  };
}

/**
 * Get the current session (server-side)
 * Can be used in Server Components, Server Actions, and API routes
 * @returns SessionResult with session data or error
 */
export async function getSession(): Promise<SessionResult> {
  const supabase = createServerComponentClient(await cookies());
  const result = await supabase.auth.getSession();

  return {
    data: {
      session: result.data.session,
    },
    error: result.error,
  };
}

/**
 * Check if user has active session and account is not deleted
 * @returns boolean indicating if user is authenticated and active
 */
export async function isAuthenticated(): Promise<boolean> {
  const { data } = await getSession();

  if (!data.session) {
    return false;
  }

  // Check if profile is not soft-deleted
  const supabase = createServerComponentClient(await cookies());
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('deleted_at')
    .eq('id', data.session.user.id)
    .single();

  if (error || !profile) {
    return false;
  }

  // User is authenticated if session exists and profile is not deleted
  return profile.deleted_at === null;
}

/**
 * Get user's roles from database
 * @param userId - User ID to fetch roles for
 * @returns Array of role names
 */
export async function getUserRoles(userId: string): Promise<string[]> {
  const supabase = createServerComponentClient(await cookies());

  const { data, error } = await supabase
    .from('profile_roles')
    .select(`
      roles (
        name
      )
    `)
    .eq('user_id', userId)
    .is('deleted_at', null);

  if (error || !data) {
    return [];
  }

  return data.map((item: any) => item.roles.name);
}

/**
 * Check if user has a specific role
 * @param userId - User ID
 * @param roleName - Role name to check
 * @returns boolean
 */
export async function hasRole(userId: string, roleName: string): Promise<boolean> {
  const roles = await getUserRoles(userId);
  return roles.includes(roleName);
}
