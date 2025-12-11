/**
 * Authentication Validation Schemas
 *
 * Zod schemas for all authentication-related forms including:
 * - User registration
 * - Login
 * - Password reset
 * - Profile updates
 */

import { z } from 'zod'

/**
 * Role enum for user registration
 */
export const roleEnum = z.enum(['student', 'teacher', 'parent', 'professional'])

/**
 * Registration form schema (Story 2.2)
 * Validates email, password, full name, and role selection
 */
export const signupSchema = z
  .object({
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Invalid email format'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    fullName: z
      .string()
      .min(2, 'Full name must be at least 2 characters')
      .max(100, 'Full name must be less than 100 characters')
      .regex(/^[a-zA-Z\s'-]+$/, 'Full name can only contain letters, spaces, hyphens, and apostrophes'),
    role: roleEnum,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export type SignupFormData = z.infer<typeof signupSchema>

/**
 * Login form schema (Story 2.6)
 * Validates email and password for authentication
 */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional().default(false),
})

export type LoginFormData = z.infer<typeof loginSchema>

/**
 * Password reset request schema (Story 2.7)
 * Validates email for password reset
 */
export const passwordResetRequestSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Invalid email format'),
})

export type PasswordResetRequestData = z.infer<typeof passwordResetRequestSchema>

/**
 * Password reset schema (Story 2.7)
 * Validates new password and confirmation
 */
export const passwordResetSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export type PasswordResetData = z.infer<typeof passwordResetSchema>

/**
 * Profile update schema (Story 2.8)
 * Validates full name for profile updates
 */
export const profileUpdateSchema = z.object({
  fullName: z
    .string()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name must be less than 100 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Full name can only contain letters, spaces, hyphens, and apostrophes'),
})

export type ProfileUpdateData = z.infer<typeof profileUpdateSchema>

/**
 * Student age verification schema (Story 2.3)
 * Validates date of birth for age verification
 */
export const studentAgeVerificationSchema = z.object({
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .refine((date) => {
      const birthDate = new Date(date)
      const today = new Date()
      return birthDate < today
    }, 'Date of birth must be in the past')
    .refine((date) => {
      const birthDate = new Date(date)
      const today = new Date()
      const age = today.getFullYear() - birthDate.getFullYear()
      const monthDiff = today.getMonth() - birthDate.getMonth()
      const adjustedAge =
        monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate()) ? age - 1 : age

      return adjustedAge >= 10 && adjustedAge <= 22
    }, 'Student must be between 10 and 22 years old'),
})

export type StudentAgeVerificationData = z.infer<typeof studentAgeVerificationSchema>

/**
 * Parental consent request schema (Story 2.4)
 * Validates parent email for consent request
 */
export const parentalConsentRequestSchema = z.object({
  parentEmail: z
    .string()
    .min(1, 'Parent email is required')
    .email('Invalid email format'),
})

export type ParentalConsentRequestData = z.infer<typeof parentalConsentRequestSchema>

/**
 * Parental consent form schema (Story 2.4)
 * Validates parent name and consent checkbox
 */
export const parentalConsentSchema = z.object({
  parentName: z
    .string()
    .min(2, 'Parent name must be at least 2 characters')
    .max(100, 'Parent name must be less than 100 characters'),
  consentGiven: z
    .boolean()
    .refine((val) => val === true, 'You must provide consent to continue'),
})

export type ParentalConsentData = z.infer<typeof parentalConsentSchema>

/**
 * Parent-child link request schema (Story 2.5)
 * Validates child email for linking existing account
 */
export const parentChildLinkRequestSchema = z.object({
  childEmail: z
    .string()
    .min(1, 'Child email is required')
    .email('Invalid email format'),
})

export type ParentChildLinkRequestData = z.infer<typeof parentChildLinkRequestSchema>

/**
 * Create child account schema (Story 2.5)
 * Validates child information for creating new student account
 */
export const createChildAccountSchema = z.object({
  fullName: z
    .string()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name must be less than 100 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Full name can only contain letters, spaces, hyphens, and apostrophes'),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .refine((date) => {
      const birthDate = new Date(date)
      const today = new Date()
      return birthDate < today
    }, 'Date of birth must be in the past')
    .refine((date) => {
      const birthDate = new Date(date)
      const today = new Date()
      const age = today.getFullYear() - birthDate.getFullYear()
      const monthDiff = today.getMonth() - birthDate.getMonth()
      const adjustedAge =
        monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate()) ? age - 1 : age

      return adjustedAge >= 10 && adjustedAge <= 22
    }, 'Child must be between 10 and 22 years old'),
  childEmail: z
    .string()
    .email('Invalid email format')
    .optional()
    .or(z.literal('')),
})

export type CreateChildAccountData = z.infer<typeof createChildAccountSchema>
