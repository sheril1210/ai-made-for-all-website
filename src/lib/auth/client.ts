/**
 * Client-side authentication utilities (Story 2.1)
 * Provides signUp, signIn, and signOut functions for client components
 */

import { createClient } from '@/lib/supabase/client';
import { getDeploymentUrl } from '@/lib/env';
import type { AuthError, AuthResponse, SignInWithPasswordCredentials, SignUpWithPasswordCredentials } from '@supabase/supabase-js';

export interface AuthResult {
  data: {
    user: any | null;
    session: any | null;
  };
  error: AuthError | null;
}

/**
 * Sign up a new user with email and password
 * @param credentials - Email and password for new user
 * @returns AuthResult with user and session or error
 */
export async function signUp(
  credentials: SignUpWithPasswordCredentials
): Promise<AuthResult> {
  const supabase = createClient();
  const result = await supabase.auth.signUp(credentials);

  return {
    data: {
      user: result.data.user,
      session: result.data.session,
    },
    error: result.error,
  };
}

/**
 * Sign in an existing user with email and password
 * @param credentials - Email and password credentials
 * @returns AuthResult with user and session or error
 */
export async function signIn(
  credentials: SignInWithPasswordCredentials
): Promise<AuthResult> {
  const supabase = createClient();
  const result = await supabase.auth.signInWithPassword(credentials);

  return {
    data: {
      user: result.data.user,
      session: result.data.session,
    },
    error: result.error,
  };
}

/**
 * Sign out the current user
 * @returns Error if sign out fails
 */
export async function signOut(): Promise<{ error: AuthError | null }> {
  const supabase = createClient();
  const result = await supabase.auth.signOut();

  return {
    error: result.error,
  };
}

/**
 * Reset password for user
 * @param email - Email address to send reset link
 * @returns Error if reset fails
 */
export async function resetPassword(
  email: string
): Promise<{ error: AuthError | null }> {
  const supabase = createClient();

  // Use standardized deployment URL
  const baseUrl = getDeploymentUrl();

  const result = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${baseUrl}/reset-password/confirm`,
  });

  return {
    error: result.error,
  };
}

/**
 * Update user password
 * @param newPassword - New password
 * @returns Error if update fails
 */
export async function updatePassword(
  newPassword: string
): Promise<{ error: AuthError | null }> {
  const supabase = createClient();
  const result = await supabase.auth.updateUser({
    password: newPassword,
  });

  return {
    error: result.error,
  };
}
