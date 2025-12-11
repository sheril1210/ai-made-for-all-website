/**
 * Tests for session management helpers (Story 2.1)
 * Testing: Session configuration and management utilities
 */

import { getSessionConfig, isSessionExpired, refreshSession } from '../session';

describe('Session Management', () => {
  describe('getSessionConfig', () => {
    it('should return session configuration with 7-day expiration', () => {
      const config = getSessionConfig();

      expect(config).toEqual({
        cookieName: 'sb-auth-token',
        cookieOptions: {
          httpOnly: true,
          secure: true,
          sameSite: 'lax',
          maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
          path: '/',
        },
      });
    });

    it('should return extended session config when remember me is true', () => {
      const config = getSessionConfig({ rememberMe: true });

      expect(config.cookieOptions.maxAge).toBe(30 * 24 * 60 * 60); // 30 days
    });

    it('should return default session config when remember me is false', () => {
      const config = getSessionConfig({ rememberMe: false });

      expect(config.cookieOptions.maxAge).toBe(7 * 24 * 60 * 60); // 7 days
    });
  });

  describe('isSessionExpired', () => {
    it('should return false for valid session', () => {
      const futureTimestamp = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
      const session = { expires_at: futureTimestamp };

      expect(isSessionExpired(session)).toBe(false);
    });

    it('should return true for expired session', () => {
      const pastTimestamp = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago
      const session = { expires_at: pastTimestamp };

      expect(isSessionExpired(session)).toBe(true);
    });

    it('should return true when expires_at is undefined', () => {
      const session = {};

      expect(isSessionExpired(session)).toBe(true);
    });
  });

  describe('refreshSession', () => {
    it('should refresh session using refresh token', async () => {
      // This will be implemented with actual Supabase client
      // For now, test the interface
      expect(refreshSession).toBeDefined();
    });
  });
});
