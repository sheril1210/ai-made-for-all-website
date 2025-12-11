/**
 * Tests for useAuth hook (Story 2.1)
 */

import { renderHook, waitFor } from '@testing-library/react';

// Mock the supabase client module BEFORE imports
jest.mock('@/lib/supabase/client', () => ({
  createClient: jest.fn(),
}));

// Mock assertNoServiceKey to prevent security checks in tests
jest.mock('@/lib/supabase/assertNoServiceKey', () => ({
  assertNoServiceKey: jest.fn(),
}));

import { useAuth } from '../useAuth';
import { createClient } from '@/lib/supabase/client';

describe('useAuth', () => {
  const mockSupabase = {
    auth: {
      getSession: jest.fn(),
      onAuthStateChange: jest.fn(),
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (createClient as jest.Mock).mockReturnValue(mockSupabase);
  });

  it('should return loading state initially', () => {
    const mockSubscription = { unsubscribe: jest.fn() };
    mockSupabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: mockSubscription },
    });
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });

    const { result } = renderHook(() => useAuth());

    expect(result.current.loading).toBe(true);
    expect(result.current.user).toBeNull();
    expect(result.current.session).toBeNull();
  });

  it('should return user and session when authenticated', async () => {
    const mockUser = { id: 'user-123', email: 'test@example.com' };
    const mockSession = { user: mockUser, access_token: 'token' };
    const mockSubscription = { unsubscribe: jest.fn() };

    mockSupabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: mockSubscription },
    });
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: mockSession },
      error: null,
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.session).toEqual(mockSession);
    expect(result.current.error).toBeNull();
  });

  it('should return null when not authenticated', async () => {
    const mockSubscription = { unsubscribe: jest.fn() };

    mockSupabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: mockSubscription },
    });
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.user).toBeNull();
    expect(result.current.session).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('should handle errors', async () => {
    const mockError = { message: 'Auth error' };
    const mockSubscription = { unsubscribe: jest.fn() };

    mockSupabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: mockSubscription },
    });
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: mockError,
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toEqual(new Error('Auth error'));
    expect(result.current.user).toBeNull();
  });

  it('should cleanup subscription on unmount', () => {
    const mockSubscription = { unsubscribe: jest.fn() };

    mockSupabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: mockSubscription },
    });
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });

    const { unmount } = renderHook(() => useAuth());
    unmount();

    expect(mockSubscription.unsubscribe).toHaveBeenCalled();
  });
});
