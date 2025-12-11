/**
 * Session management utilities (Story 2.1)
 * Handles session configuration and validation
 */

import type { Session } from '@supabase/supabase-js';

export interface SessionConfig {
  cookieName: string;
  cookieOptions: {
    httpOnly: boolean;
    secure: boolean;
    sameSite: 'lax' | 'strict' | 'none';
    maxAge: number;
    path: string;
  };
}

/**
 * Get session configuration for cookies
 * Implements NFR12 (TLS 1.2+) and NFR14 (secure session tokens)
 * @param options - Configuration options
 * @returns SessionConfig object
 */
export function getSessionConfig(options?: {
  rememberMe?: boolean;
}): SessionConfig {
  const maxAge = options?.rememberMe
    ? 30 * 24 * 60 * 60 // 30 days
    : 7 * 24 * 60 * 60; // 7 days (default)

  return {
    cookieName: 'sb-auth-token',
    cookieOptions: {
      httpOnly: true, // Prevent XSS attacks
      secure: true, // HTTPS only (NFR12)
      sameSite: 'lax', // CSRF protection
      maxAge: maxAge,
      path: '/',
    },
  };
}

/**
 * Check if a session is expired
 * @param session - Session object (partial with expires_at)
 * @returns boolean indicating if session is expired
 */
export function isSessionExpired(session: Partial<Session>): boolean {
  if (!session.expires_at) {
    return true;
  }

  const expiresAt = session.expires_at;
  const now = Math.floor(Date.now() / 1000);

  return now >= expiresAt;
}

/**
 * Refresh session using refresh token
 * @param refreshToken - Refresh token
 * @returns New session or error
 */
export async function refreshSession(refreshToken: string) {
  // Note: This will be called by Supabase client automatically
  // This is a utility for manual refresh if needed
  const { createClient } = await import('@/lib/supabase/client');
  const supabase = createClient();

  const { data, error } = await supabase.auth.refreshSession({
    refresh_token: refreshToken,
  });

  return { data, error };
}

/**
 * Get session expiry time in seconds
 * @param session - Session object
 * @returns Seconds until expiry or null if no expiry
 */
export function getSessionExpirySeconds(session: Session | null): number | null {
  if (!session || !session.expires_at) {
    return null;
  }

  const now = Math.floor(Date.now() / 1000);
  const expiresAt = session.expires_at;

  return Math.max(0, expiresAt - now);
}

/**
 * Check if session needs refresh (within 5 minutes of expiry)
 * @param session - Session object
 * @returns boolean indicating if refresh is needed
 */
export function needsSessionRefresh(session: Session | null): boolean {
  const expirySeconds = getSessionExpirySeconds(session);

  if (expirySeconds === null) {
    return false;
  }

  // Refresh if less than 5 minutes remaining
  return expirySeconds < 5 * 60;
}
