/**
 * Sign Up Page Tests (Story 2.2)
 *
 * Tests for the multi-role registration flow including:
 * - Form rendering and accessibility
 * - Input validation
 * - Role selection
 * - Supabase Auth integration
 * - Profile and role creation
 * - Error handling
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import SignupPage from '../page'
import { supabase } from '@/lib/supabase/client'

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}))

// Mock Supabase client
jest.mock('@/lib/supabase/client', () => ({
  supabase: {
    auth: {
      signUp: jest.fn(),
    },
    from: jest.fn(),
  },
}))

describe('SignupPage', () => {
  const mockPush = jest.fn()
  const mockFrom = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useRouter as jest.Mock).mockReturnValue({ push: mockPush })
    ;(supabase.from as jest.Mock).mockReturnValue({
      insert: jest.fn().mockReturnValue({
        error: null,
      }),
    })
  })

  describe('Rendering', () => {
    it('renders the signup form with all required fields', () => {
      render(<SignupPage />)

      expect(screen.getByLabelText(/full name/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument()
      expect(screen.getByText(/i am a\.\.\./i)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument()
    })

    it('renders all role options', () => {
      render(<SignupPage />)

      expect(screen.getByText(/student/i)).toBeInTheDocument()
      expect(screen.getByText(/teacher/i)).toBeInTheDocument()
      expect(screen.getByText(/parent/i)).toBeInTheDocument()
      expect(screen.getByText(/professional/i)).toBeInTheDocument()
    })

    it('has a link to login page', () => {
      render(<SignupPage />)

      const loginLink = screen.getByRole('link', { name: /log in/i })
      expect(loginLink).toBeInTheDocument()
      expect(loginLink).toHaveAttribute('href', '/login')
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA labels for form inputs', () => {
      render(<SignupPage />)

      const emailInput = screen.getByLabelText(/email address/i)
      const passwordInput = screen.getByLabelText(/^password$/i)

      expect(emailInput).toHaveAttribute('type', 'email')
      expect(passwordInput).toHaveAttribute('type', 'password')
    })

    it('displays validation errors with proper ARIA attributes', async () => {
      const user = userEvent.setup()
      render(<SignupPage />)

      const submitButton = screen.getByRole('button', { name: /create account/i })
      await user.click(submitButton)

      await waitFor(() => {
        const emailInput = screen.getByLabelText(/email address/i)
        expect(emailInput).toHaveAttribute('aria-invalid', 'true')
      })
    })
  })

  describe('Form Validation', () => {
    it('validates email format', async () => {
      const user = userEvent.setup()
      render(<SignupPage />)

      const emailInput = screen.getByLabelText(/email address/i)
      await user.type(emailInput, 'invalid-email')

      const submitButton = screen.getByRole('button', { name: /create account/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/invalid email format/i)).toBeInTheDocument()
      })
    })

    it('validates password length', async () => {
      const user = userEvent.setup()
      render(<SignupPage />)

      const passwordInput = screen.getByLabelText(/^password$/i)
      await user.type(passwordInput, 'short')

      const submitButton = screen.getByRole('button', { name: /create account/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument()
      })
    })

    it('validates password confirmation match', async () => {
      const user = userEvent.setup()
      render(<SignupPage />)

      const passwordInput = screen.getByLabelText(/^password$/i)
      const confirmPasswordInput = screen.getByLabelText(/confirm password/i)

      await user.type(passwordInput, 'Password123')
      await user.type(confirmPasswordInput, 'DifferentPassword123')

      const submitButton = screen.getByRole('button', { name: /create account/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument()
      })
    })

    it('validates full name format', async () => {
      const user = userEvent.setup()
      render(<SignupPage />)

      const fullNameInput = screen.getByLabelText(/full name/i)
      await user.type(fullNameInput, 'A')

      const submitButton = screen.getByRole('button', { name: /create account/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/full name must be at least 2 characters/i)).toBeInTheDocument()
      })
    })
  })

  describe('Role Selection', () => {
    it('allows selecting a role', async () => {
      const user = userEvent.setup()
      render(<SignupPage />)

      const studentButton = screen.getByRole('button', { name: /student learning ai concepts/i })
      await user.click(studentButton)

      expect(studentButton).toHaveClass('border-indigo-600')
    })

    it('allows changing role selection', async () => {
      const user = userEvent.setup()
      render(<SignupPage />)

      const teacherButton = screen.getByRole('button', { name: /teacher teaching ai literacy/i })
      await user.click(teacherButton)

      expect(teacherButton).toHaveClass('border-indigo-600')

      const parentButton = screen.getByRole('button', { name: /parent supporting my child's learning/i })
      await user.click(parentButton)

      expect(parentButton).toHaveClass('border-indigo-600')
      expect(teacherButton).not.toHaveClass('border-indigo-600')
    })
  })

  describe('Registration Flow', () => {
    it('successfully registers a student user', async () => {
      const user = userEvent.setup()
      const mockUserId = '123e4567-e89b-12d3-a456-426614174000'

      ;(supabase.auth.signUp as jest.Mock).mockResolvedValue({
        data: {
          user: { id: mockUserId },
        },
        error: null,
      })

      const mockInsert = jest.fn().mockResolvedValue({ error: null })
      ;(supabase.from as jest.Mock).mockReturnValue({
        insert: mockInsert,
      })

      render(<SignupPage />)

      // Fill in form
      await user.type(screen.getByLabelText(/full name/i), 'John Doe')
      await user.type(screen.getByLabelText(/email address/i), 'john@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'Password123')
      await user.type(screen.getByLabelText(/confirm password/i), 'Password123')
      await user.click(screen.getByRole('button', { name: /student learning ai concepts/i }))

      // Submit form
      await user.click(screen.getByRole('button', { name: /create account/i }))

      await waitFor(() => {
        expect(supabase.auth.signUp).toHaveBeenCalledWith({
          email: 'john@example.com',
          password: 'Password123',
          options: {
            data: {
              full_name: 'John Doe',
            },
          },
        })
      })

      // Verify profile creation
      expect(mockInsert).toHaveBeenCalledWith({
        id: mockUserId,
        full_name: 'John Doe',
        email: 'john@example.com',
      })

      // Verify redirect to age verification for students
      expect(mockPush).toHaveBeenCalledWith('/onboarding/age-verification')
    })

    it('redirects teacher to teacher dashboard', async () => {
      const user = userEvent.setup()
      const mockUserId = '123e4567-e89b-12d3-a456-426614174000'

      ;(supabase.auth.signUp as jest.Mock).mockResolvedValue({
        data: {
          user: { id: mockUserId },
        },
        error: null,
      })

      const mockInsert = jest.fn().mockResolvedValue({ error: null })
      ;(supabase.from as jest.Mock).mockReturnValue({
        insert: mockInsert,
      })

      render(<SignupPage />)

      await user.type(screen.getByLabelText(/full name/i), 'Jane Teacher')
      await user.type(screen.getByLabelText(/email address/i), 'jane@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'Password123')
      await user.type(screen.getByLabelText(/confirm password/i), 'Password123')
      await user.click(screen.getByRole('button', { name: /teacher teaching ai literacy/i }))

      await user.click(screen.getByRole('button', { name: /create account/i }))

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/dashboard/teacher')
      })
    })
  })

  describe('Error Handling', () => {
    it('displays error when email is already in use', async () => {
      const user = userEvent.setup()

      ;(supabase.auth.signUp as jest.Mock).mockResolvedValue({
        data: { user: null },
        error: { message: 'User already registered' },
      })

      render(<SignupPage />)

      await user.type(screen.getByLabelText(/full name/i), 'John Doe')
      await user.type(screen.getByLabelText(/email address/i), 'existing@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'Password123')
      await user.type(screen.getByLabelText(/confirm password/i), 'Password123')

      await user.click(screen.getByRole('button', { name: /create account/i }))

      await waitFor(() => {
        expect(screen.getByText(/this email is already in use/i)).toBeInTheDocument()
      })
    })

    it('displays error when password is too weak', async () => {
      const user = userEvent.setup()

      ;(supabase.auth.signUp as jest.Mock).mockResolvedValue({
        data: { user: null },
        error: { message: 'Password should be at least 8 characters' },
      })

      render(<SignupPage />)

      await user.type(screen.getByLabelText(/full name/i), 'John Doe')
      await user.type(screen.getByLabelText(/email address/i), 'john@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'weak')
      await user.type(screen.getByLabelText(/confirm password/i), 'weak')

      await user.click(screen.getByRole('button', { name: /create account/i }))

      await waitFor(() => {
        expect(screen.getByText(/password is too weak/i)).toBeInTheDocument()
      })
    })

    it('disables submit button while loading', async () => {
      const user = userEvent.setup()

      ;(supabase.auth.signUp as jest.Mock).mockImplementation(
        () => new Promise((resolve) => setTimeout(resolve, 1000))
      )

      render(<SignupPage />)

      await user.type(screen.getByLabelText(/full name/i), 'John Doe')
      await user.type(screen.getByLabelText(/email address/i), 'john@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'Password123')
      await user.type(screen.getByLabelText(/confirm password/i), 'Password123')

      const submitButton = screen.getByRole('button', { name: /create account/i })
      await user.click(submitButton)

      expect(submitButton).toBeDisabled()
      expect(screen.getByText(/creating account\.\.\./i)).toBeInTheDocument()
    })
  })
})
