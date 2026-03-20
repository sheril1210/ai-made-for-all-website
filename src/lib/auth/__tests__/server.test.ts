/**
 * Tests for server-side auth utilities (Story 2.1)
 * Testing: getUser, getSession server-side functions
 */

// Mock next/headers
jest.mock('next/headers', () => ({
  cookies: jest.fn().mockImplementation(() => Promise.resolve({
    get: jest.fn(),
    set: jest.fn(),
  })),
}));

// Mock the supabase server module BEFORE imports
jest.mock('@/lib/supabase/server', () => ({
  createServerComponentClient: jest.fn(),
  createRouteHandlerClient: jest.fn(),
  createClient: jest.fn(),
}));

import { getUser, getSession } from '../server';
import { createServerComponentClient } from '@/lib/supabase/server';

describe('Auth Server', () => {
  const mockSupabaseClient = {
    auth: {
      getUser: jest.fn(),
      getSession: jest.fn(),
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (createServerComponentClient as jest.Mock).mockReturnValue(mockSupabaseClient);
  });

  describe('getUser', () => {
    it('should return authenticated user', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        aud: 'authenticated',
        role: 'authenticated'
      };
      mockSupabaseClient.auth.getUser.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const result = await getUser();

      expect(mockSupabaseClient.auth.getUser).toHaveBeenCalled();
      expect(result.data?.user).toEqual(mockUser);
      expect(result.error).toBeNull();
    });

    it('should return null when no user is authenticated', async () => {
      mockSupabaseClient.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const result = await getUser();

      expect(result.data.user).toBeNull();
    });

    it('should return error when auth check fails', async () => {
      const mockError = { message: 'Auth check failed' };
      mockSupabaseClient.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: mockError,
      });

      const result = await getUser();

      expect(result.error).toEqual(mockError);
    });
  });

  describe('getSession', () => {
    it('should return active session', async () => {
      const mockSession = {
        access_token: 'token-123',
        user: { id: 'user-123', email: 'test@example.com' }
      };
      mockSupabaseClient.auth.getSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      const result = await getSession();

      expect(mockSupabaseClient.auth.getSession).toHaveBeenCalled();
      expect(result.data?.session).toEqual(mockSession);
      expect(result.error).toBeNull();
    });

    it('should return null when no session exists', async () => {
      mockSupabaseClient.auth.getSession.mockResolvedValue({
        data: { session: null },
        error: null,
      });

      const result = await getSession();

      expect(result.data.session).toBeNull();
    });

    it('should return error when session check fails', async () => {
      const mockError = { message: 'Session check failed' };
      mockSupabaseClient.auth.getSession.mockResolvedValue({
        data: { session: null },
        error: mockError,
      });

      const result = await getSession();

      expect(result.error).toEqual(mockError);
    });
  });
});
