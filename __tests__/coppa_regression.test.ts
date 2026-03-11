/**
 * COPPA Redirection Regression Test
 *
 * This test reproduces the issue where students under 13 with account_status: 'active'
 * can bypass the parental consent requirement.
 */

import { NextRequest, NextResponse } from 'next/server'
import { middleware } from '../src/middleware'
import { createServerClient } from '@supabase/ssr'

// Mock Supabase SSR
jest.mock('@supabase/ssr', () => ({
  createServerClient: jest.fn(),
}))

// Mock environment variables for middleware
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co'
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key'

describe('COPPA Redirection Enforcement', () => {
  let mockSupabase: any

  beforeEach(() => {
    jest.clearAllMocks()
    mockSupabase = {
      auth: {
        getUser: jest.fn(),
        signOut: jest.fn(),
      },
      from: jest.fn(),
    }
    ;(createServerClient as jest.Mock).mockReturnValue(mockSupabase)
  })

  it('fails to redirect student under 13 when account_status is "active" (Reproducing Bug)', async () => {
    const mockUserId = '123e4567-e89b-12d3-a456-426614174000'

    // Mock user session
    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: { id: mockUserId, email: 'student@example.com' } },
      error: null,
    })

    // Mock profile and roles
    // The bug is that if account_status is 'active', it skips COPPA check
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'profiles') {
        return {
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              is: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({
                  data: {
                    id: mockUserId,
                    account_status: 'active', // SIMULATING THE BUG: User is marked active
                    deleted_at: null,
                    profile_roles: [
                      { roles: { name: 'student' } }
                    ]
                  },
                  error: null,
                })
              })
            })
          })
        }
      }
      if (table === 'students') {
        return {
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: { id: mockUserId, age_group: '10-13' },
                error: null,
              }),
            }),
          }),
        }
      }
      if (table === 'parental_consents') {
        return {
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              maybeSingle: jest.fn().mockResolvedValue({
                data: { consent_given_at: null }, // NO CONSENT GIVEN
                error: null,
              }),
            }),
          }),
        }
      }
      return {}
    })

    const request = new NextRequest(new URL('http://localhost:3000/dashboard/student'))
    const response = await middleware(request)

    // CURRENT BEHAVIOR (BUG): It returns a next() response (200/null location) because status is 'active'
    // This part confirms the bug exists if the test fails or if we assert it doesn't redirect
    expect(response.status).not.toBe(307)
    expect(response.headers.get('location')).toBeNull() 
  })
})
