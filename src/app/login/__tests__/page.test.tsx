/**
 * Login Page Tests (Story 2.6)
 *
 * Tests for the user login flow including:
 * - Form rendering and accessibility
 * - Input validation
 * - Supabase Auth integration
 * - Account status checking
 * - Error handling
 */

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import LoginPage from '../page'
import { supabase } from '@/lib/supabase/client'

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(() => ({
    push: jest.fn(),
    refresh: jest.fn(),
  })),
  useSearchParams: jest.fn(() => ({
    get: jest.fn(),
  })),
}))

// Mock Supabase client
jest.mock('@/lib/supabase/client', () => ({
  supabase: {
    auth: {
      signInWithPassword: jest.fn(),
      signOut: jest.fn(),
    },
    from: jest.fn(),
  },
}))

describe('LoginPage', () => {
  const mockPush = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
      ; (useRouter as jest.Mock).mockReturnValue({
        push: mockPush,
        refresh: jest.fn(),
      })

    // Mock window.location
    delete (window as any).location
    window.location = { ...window.location, href: '', assign: jest.fn(), replace: jest.fn((url) => { (window.location as any).href = url }) } as any
  })

  describe('Rendering', () => {
    it('renders the login form with all required fields', () => {
      render(<LoginPage />)

      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/remember me for 30 days/i)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /log in/i })).toBeInTheDocument()
    })

    it('has a forgot password link', () => {
      render(<LoginPage />)

      const forgotLink = screen.getByRole('link', { name: /forgot password/i })
      expect(forgotLink).toBeInTheDocument()
      expect(forgotLink).toHaveAttribute('href', '/reset-password')
    })

    it('has a create account button', () => {
      render(<LoginPage />)

      const signupLink = screen.getByRole('link', { name: /create account/i })
      expect(signupLink).toBeInTheDocument()
      expect(signupLink).toHaveAttribute('href', '/signup')
    })
  })

  describe('Form Validation', () => {
    it('validates email format', async () => {
      const user = userEvent.setup()
      render(<LoginPage />)

      await user.type(screen.getByLabelText(/email address/i), 'not-an-email')
      await user.type(screen.getByLabelText(/^password$/i), 'Password123')
      await user.click(screen.getByRole('button', { name: /log in/i }))

      await waitFor(() => {
        expect(screen.getByLabelText(/email address/i)).toHaveAttribute('aria-invalid', 'true')
      })
    })

    it('requires password', async () => {
      const user = userEvent.setup()
      render(<LoginPage />)

      const emailInput = screen.getByLabelText(/email address/i)
      await user.type(emailInput, 'test@example.com')

      const submitButton = screen.getByRole('button', { name: /log in/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/password is required/i)).toBeInTheDocument()
      })
    })
  })

  describe('Login Flow', () => {
    it('successfully logs in a student user', async () => {
      const user = userEvent.setup()
      const mockUserId = '123e4567-e89b-12d3-a456-426614174000'

        ; (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({
          data: {
            user: { id: mockUserId },
          },
          error: null,
        })

        ; (supabase.from as jest.Mock).mockImplementation((table: string) => {
          if (table === 'profiles') {
            return {
              select: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                  single: jest.fn().mockResolvedValue({
                    data: { id: mockUserId, full_name: 'John Doe', deleted_at: null },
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
                    data: [{ roles: { name: 'student' } }],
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
                      data: { id: mockUserId, age_group: '14-17' },
                      error: null,
                    }),
                  }),
                }),
              }),
            }
          }
          return {}
        })

      render(<LoginPage />)

      await user.type(screen.getByLabelText(/email address/i), 'john@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'Password123')
      await user.click(screen.getByRole('button', { name: /log in/i }))

      await waitFor(() => {
        expect(window.location.href).toBe('/dashboard/student')
      })
    })

    it('redirects teacher to teacher dashboard', async () => {
      const user = userEvent.setup()
      const mockUserId = '123e4567-e89b-12d3-a456-426614174000'

        ; (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({
          data: {
            user: { id: mockUserId },
          },
          error: null,
        })

        ; (supabase.from as jest.Mock).mockImplementation((table: string) => {
          if (table === 'profiles') {
            return {
              select: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                  single: jest.fn().mockResolvedValue({
                    data: { id: mockUserId, full_name: 'Jane Teacher', deleted_at: null },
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
                    data: [{ roles: { name: 'teacher' } }],
                    error: null,
                  }),
                }),
              }),
            }
          }
          return {}
        })

      render(<LoginPage />)

      await user.type(screen.getByLabelText(/email address/i), 'jane@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'Password123')
      await user.click(screen.getByRole('button', { name: /log in/i }))

      await waitFor(() => {
        expect(window.location.href).toBe('/teacher/dashboard')
      })
    })
  })

  describe('Error Handling', () => {
    it('displays error for invalid credentials', async () => {
      const user = userEvent.setup()

        ; (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({
          data: { user: null },
          error: { message: 'Invalid login credentials' },
        })

      render(<LoginPage />)

      await user.type(screen.getByLabelText(/email address/i), 'wrong@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'wrongpassword')
      await user.click(screen.getByRole('button', { name: /log in/i }))

      await waitFor(() => {
        expect(screen.getByText(/invalid email or password/i)).toBeInTheDocument()
      })
    })

    it('prevents login for deactivated accounts', async () => {
      const user = userEvent.setup()
      const mockUserId = '123e4567-e89b-12d3-a456-426614174000'

        ; (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({
          data: {
            user: { id: mockUserId },
          },
          error: null,
        })

        ; (supabase.from as jest.Mock).mockImplementation((table: string) => {
          if (table === 'profiles') {
            return {
              select: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                  single: jest.fn().mockResolvedValue({
                    data: {
                      id: mockUserId,
                      full_name: 'Deactivated User',
                      deleted_at: '2025-01-01T00:00:00Z',
                    },
                    error: null,
                  }),
                }),
              }),
            }
          }
          return {}
        })

      render(<LoginPage />)

      await user.type(screen.getByLabelText(/email address/i), 'deactivated@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'Password123')
      await user.click(screen.getByRole('button', { name: /log in/i }))

      await waitFor(() => {
        expect(screen.getByText(/your account has been deactivated/i)).toBeInTheDocument()
        expect(supabase.auth.signOut).toHaveBeenCalled()
      })
    })

    it('prevents login for students pending parental consent', async () => {
      const user = userEvent.setup()
      const mockUserId = '123e4567-e89b-12d3-a456-426614174000'

        ; (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({
          data: {
            user: { id: mockUserId },
          },
          error: null,
        })

        ; (supabase.from as jest.Mock).mockImplementation((table: string) => {
          if (table === 'profiles') {
            return {
              select: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                  single: jest.fn().mockResolvedValue({
                    data: {
                      id: mockUserId,
                      full_name: 'Young Student',
                      deleted_at: null,
                      account_status: 'pending_parental_consent'
                    },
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
                    data: [{ roles: { name: 'student' } }],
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
                      data: { id: mockUserId, age_group: '10-13' },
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
                    data: { consent_given_at: null },
                    error: null,
                  }),
                }),
              }),
            }
          }
          return {}
        })

      render(<LoginPage />)

      await user.type(screen.getByLabelText(/email address/i), 'youngstudent@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'Password123')
      await user.click(screen.getByRole('button', { name: /log in/i }))

      await waitFor(() => {
        expect(window.location.href).toBe('/consent-pending')
      })
    })
  })
})
