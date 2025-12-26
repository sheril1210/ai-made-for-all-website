/**
 * Middleware Tests (Story 2.9)
 *
 * Tests for route protection middleware including:
 * - Public route access
 * - Protected route authentication
 * - Account status checking (soft delete)
 * - Role-based access control
 * - Parental consent enforcement
 */

import { NextRequest, NextResponse } from 'next/server'
import { middleware } from '../middleware'

// Mock Supabase client
//jest.mock('@supabase/auth-helpers-nextjs', () => ({
 // createMiddlewareClient: jest.fn(),
//}))

//const mockCreateMiddlewareClient = require('@supabase/auth-helpers-nextjs').createMiddlewareClient

describe('Middleware', () => {
  let mockSupabase: any

  beforeEach(() => {
    jest.clearAllMocks()
    mockSupabase = {
      auth: {
        getSession: jest.fn(),
        signOut: jest.fn(),
      },
      from: jest.fn(),
    }
    mockCreateMiddlewareClient.mockReturnValue(mockSupabase)
  })

  describe('Public Routes', () => {
    const publicRoutes = ['/', '/login', '/signup', '/reset-password', '/consent/token']

    publicRoutes.forEach((route) => {
      it(`allows access to ${route} without authentication`, async () => {
        mockSupabase.auth.getSession.mockResolvedValue({
          data: { session: null },
        })

        const request = new NextRequest(new URL(route, 'http://localhost:3000'))
        const response = await middleware(request)

        expect(response).toBeDefined()
        expect(response.status).not.toBe(307) // Not a redirect
      })
    })
  })

  describe('Protected Routes - Authentication', () => {
    it('redirects unauthenticated user from /dashboard to /login', async () => {
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: null },
      })

      const request = new NextRequest(new URL('/dashboard/student', 'http://localhost:3000'))
      const response = await middleware(request)

      expect(response.status).toBe(307) // Redirect
      expect(response.headers.get('location')).toContain('/login')
      expect(response.headers.get('location')).toContain('redirect=%2Fdashboard%2Fstudent')
    })

    it('redirects unauthenticated user from /profile to /login', async () => {
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: null },
      })

      const request = new NextRequest(new URL('/profile', 'http://localhost:3000'))
      const response = await middleware(request)

      expect(response.status).toBe(307)
      expect(response.headers.get('location')).toContain('/login')
    })
  })

  describe('Account Status Checks', () => {
    it('allows access for active authenticated user', async () => {
      const mockUserId = '123e4567-e89b-12d3-a456-426614174000'

      mockSupabase.auth.getSession.mockResolvedValue({
        data: {
          session: {
            user: { id: mockUserId },
          },
        },
      })

      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'profiles') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({
                  data: { id: mockUserId, deleted_at: null },
                  error: null,
                }),
              }),
            }),
          }
        }
        if (table === 'profile_roles') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                is: jest.fn().mockResolvedValue({
                  data: [{ role_name: 'student' }],
                  error: null,
                }),
              }),
            }),
          }
        }
        return {}
      })

      const request = new NextRequest(new URL('/dashboard/student', 'http://localhost:3000'))
      const response = await middleware(request)

      expect(response).toBeDefined()
      // Should not redirect to login
      expect(response.headers.get('location')).not.toContain('/login')
    })

    it('redirects deactivated user to login', async () => {
      const mockUserId = '123e4567-e89b-12d3-a456-426614174000'

      mockSupabase.auth.getSession.mockResolvedValue({
        data: {
          session: {
            user: { id: mockUserId },
          },
        },
      })

      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'profiles') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({
                  data: {
                    id: mockUserId,
                    deleted_at: '2025-01-01T00:00:00Z', // Account is deleted
                  },
                  error: null,
                }),
              }),
            }),
          }
        }
        return {}
      })

      const request = new NextRequest(new URL('/dashboard/student', 'http://localhost:3000'))
      const response = await middleware(request)

      expect(response.status).toBe(307)
      expect(response.headers.get('location')).toContain('/login')
      expect(response.headers.get('location')).toContain('error=account_deactivated')
      expect(mockSupabase.auth.signOut).toHaveBeenCalled()
    })
  })

  describe('Role-Based Access Control', () => {
    it('allows student to access student dashboard', async () => {
      const mockUserId = '123e4567-e89b-12d3-a456-426614174000'

      mockSupabase.auth.getSession.mockResolvedValue({
        data: {
          session: {
            user: { id: mockUserId },
          },
        },
      })

      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'profiles') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({
                  data: { id: mockUserId, deleted_at: null },
                  error: null,
                }),
              }),
            }),
          }
        }
        if (table === 'profile_roles') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                is: jest.fn().mockResolvedValue({
                  data: [{ role_name: 'student' }],
                  error: null,
                }),
              }),
            }),
          }
        }
        if (table === 'students') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                is: jest.fn().mockReturnValue({
                  single: jest.fn().mockResolvedValue({
                    data: { age_group: '14-17' },
                    error: null,
                  }),
                }),
              }),
            }),
          }
        }
        return {}
      })

      const request = new NextRequest(new URL('/dashboard/student', 'http://localhost:3000'))
      const response = await middleware(request)

      expect(response).toBeDefined()
      expect(response.headers.get('location')).not.toContain('/login')
    })

    it('redirects teacher to teacher dashboard when accessing student dashboard', async () => {
      const mockUserId = '123e4567-e89b-12d3-a456-426614174000'

      mockSupabase.auth.getSession.mockResolvedValue({
        data: {
          session: {
            user: { id: mockUserId },
          },
        },
      })

      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'profiles') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({
                  data: { id: mockUserId, deleted_at: null },
                  error: null,
                }),
              }),
            }),
          }
        }
        if (table === 'profile_roles') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                is: jest.fn().mockResolvedValue({
                  data: [{ role_name: 'teacher' }],
                  error: null,
                }),
              }),
            }),
          }
        }
        return {}
      })

      const request = new NextRequest(new URL('/dashboard/student', 'http://localhost:3000'))
      const response = await middleware(request)

      expect(response.status).toBe(307)
      expect(response.headers.get('location')).toContain('/dashboard/teacher')
    })

    it('allows admin to access admin routes', async () => {
      const mockUserId = '123e4567-e89b-12d3-a456-426614174000'

      mockSupabase.auth.getSession.mockResolvedValue({
        data: {
          session: {
            user: { id: mockUserId },
          },
        },
      })

      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'profiles') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({
                  data: { id: mockUserId, deleted_at: null },
                  error: null,
                }),
              }),
            }),
          }
        }
        if (table === 'profile_roles') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                is: jest.fn().mockResolvedValue({
                  data: [{ role_name: 'admin' }],
                  error: null,
                }),
              }),
            }),
          }
        }
        return {}
      })

      const request = new NextRequest(new URL('/admin/users', 'http://localhost:3000'))
      const response = await middleware(request)

      expect(response).toBeDefined()
      expect(response.headers.get('location')).not.toContain('/dashboard')
    })
  })

  describe('Parental Consent Enforcement', () => {
    it('redirects student under 13 without consent to consent pending page', async () => {
      const mockUserId = '123e4567-e89b-12d3-a456-426614174000'

      mockSupabase.auth.getSession.mockResolvedValue({
        data: {
          session: {
            user: { id: mockUserId },
          },
        },
      })

      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'profiles') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({
                  data: { id: mockUserId, deleted_at: null },
                  error: null,
                }),
              }),
            }),
          }
        }
        if (table === 'profile_roles') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                is: jest.fn().mockResolvedValue({
                  data: [{ role_name: 'student' }],
                  error: null,
                }),
              }),
            }),
          }
        }
        if (table === 'students') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                is: jest.fn().mockReturnValue({
                  single: jest.fn().mockResolvedValue({
                    data: { age_group: '10-13' },
                    error: null,
                  }),
                }),
              }),
            }),
          }
        }
        if (table === 'parental_consents') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({
                  data: { consent_given_at: null }, // No consent
                  error: null,
                }),
              }),
            }),
          }
        }
        return {}
      })

      const request = new NextRequest(new URL('/dashboard/student', 'http://localhost:3000'))
      const response = await middleware(request)

      expect(response.status).toBe(307)
      expect(response.headers.get('location')).toContain('/consent-pending')
    })

    it('allows student under 13 with consent to access dashboard', async () => {
      const mockUserId = '123e4567-e89b-12d3-a456-426614174000'

      mockSupabase.auth.getSession.mockResolvedValue({
        data: {
          session: {
            user: { id: mockUserId },
          },
        },
      })

      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'profiles') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({
                  data: { id: mockUserId, deleted_at: null },
                  error: null,
                }),
              }),
            }),
          }
        }
        if (table === 'profile_roles') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                is: jest.fn().mockResolvedValue({
                  data: [{ role_name: 'student' }],
                  error: null,
                }),
              }),
            }),
          }
        }
        if (table === 'students') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                is: jest.fn().mockReturnValue({
                  single: jest.fn().mockResolvedValue({
                    data: { age_group: '10-13' },
                    error: null,
                  }),
                }),
              }),
            }),
          }
        }
        if (table === 'parental_consents') {
          return {
            select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({
                  data: { consent_given_at: '2025-01-01T00:00:00Z' }, // Consent given
                  error: null,
                }),
              }),
            }),
          }
        }
        return {}
      })

      const request = new NextRequest(new URL('/dashboard/student', 'http://localhost:3000'))
      const response = await middleware(request)

      expect(response).toBeDefined()
      expect(response.headers.get('location')).not.toContain('/consent-pending')
    })
  })
})
