/**
 * Tests for client-side auth utilities (Story 2.1)
 * Testing: signUp, signIn, signOut client-side auth functions
 */

// Mock the supabase client module BEFORE imports
jest.mock('@/lib/supabase/client', () => ({
  createClient: jest.fn(),
}));

// Mock assertNoServiceKey to prevent security checks in tests
jest.mock('@/lib/supabase/assertNoServiceKey', () => ({
  assertNoServiceKey: jest.fn(),
}));

import { signUp, signIn, signOut } from '../client';
import { createClient } from '@/lib/supabase/client';

describe('Auth Client', () => {
  const mockSupabaseClient = {
    auth: {
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      signOut: jest.fn(),
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (createClient as jest.Mock).mockReturnValue(mockSupabaseClient);
  });

  describe('signUp', () => {
    it('should create a new user with email and password', async () => {
      const mockUser = { id: 'user-123', email: 'test@example.com' };
      mockSupabaseClient.auth.signUp.mockResolvedValue({
        data: { user: mockUser, session: { access_token: 'token' } },
        error: null,
      });

      const result = await signUp({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(mockSupabaseClient.auth.signUp).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
      expect(result.data?.user).toEqual(mockUser);
      expect(result.error).toBeNull();
    });

    it('should return error when signup fails', async () => {
      const mockError = { message: 'Email already in use' };
      mockSupabaseClient.auth.signUp.mockResolvedValue({
        data: { user: null, session: null },
        error: mockError,
      });

      const result = await signUp({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result.error).toEqual(mockError);
      expect(result.data.user).toBeNull();
    });
  });

  describe('signIn', () => {
    it('should authenticate user with valid credentials', async () => {
      const mockUser = { id: 'user-123', email: 'test@example.com' };
      mockSupabaseClient.auth.signInWithPassword.mockResolvedValue({
        data: { user: mockUser, session: { access_token: 'token' } },
        error: null,
      });

      const result = await signIn({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(mockSupabaseClient.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
      expect(result.data?.user).toEqual(mockUser);
      expect(result.error).toBeNull();
    });

    it('should return error with invalid credentials', async () => {
      const mockError = { message: 'Invalid login credentials' };
      mockSupabaseClient.auth.signInWithPassword.mockResolvedValue({
        data: { user: null, session: null },
        error: mockError,
      });

      const result = await signIn({
        email: 'test@example.com',
        password: 'wrongpassword',
      });

      expect(result.error).toEqual(mockError);
      expect(result.data.user).toBeNull();
    });
  });

  describe('signOut', () => {
    it('should sign out user successfully', async () => {
      mockSupabaseClient.auth.signOut.mockResolvedValue({
        error: null,
      });

      const result = await signOut();

      expect(mockSupabaseClient.auth.signOut).toHaveBeenCalled();
      expect(result.error).toBeNull();
    });

    it('should return error when signout fails', async () => {
      const mockError = { message: 'Sign out failed' };
      mockSupabaseClient.auth.signOut.mockResolvedValue({
        error: mockError,
      });

      const result = await signOut();

      expect(result.error).toEqual(mockError);
    });
  });
});
