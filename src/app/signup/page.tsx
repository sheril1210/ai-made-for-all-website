'use client'

/**
 * Sign Up Page (Story 2.2: Multi-Role Registration Flow)
 *
 * This page allows new users to create an account by:
 * - Entering email, password, and full name
 * - Selecting their role (student, teacher, parent, professional)
 * - Creating a profile in Supabase Auth and profiles table
 * - Assigning the selected role via profile_roles table
 *
 * Flow:
 * 1. User fills registration form
 * 2. Form validates with Zod schema
 * 3. Supabase Auth creates user account
 * 4. Profile created in profiles table
 * 5. Role assigned in profile_roles table
 * 6. If student is selected, redirect to age verification (Story 2.3)
 * 7. Otherwise, redirect to role-specific onboarding
 */

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { signupSchema, SignupFormData } from '@/lib/validations/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

export default function SignupPage() {
  const router = useRouter()
  const [formData, setFormData] = useState<SignupFormData>({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    role: 'student',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof SignupFormData, string>>>({})
  const [generalError, setGeneralError] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    // Clear error for this field when user starts typing
    if (errors[name as keyof SignupFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const handleRoleChange = (role: SignupFormData['role']) => {
    setFormData((prev) => ({ ...prev, role }))
    if (errors.role) {
      setErrors((prev) => ({ ...prev, role: undefined }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setGeneralError('')
    setErrors({})
    setIsLoading(true)

    try {
      // Validate form data
      const validatedData = signupSchema.parse(formData)

      // Step 1: Create user in Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: validatedData.email,
        password: validatedData.password,
        options: {
          data: {
            full_name: validatedData.fullName,
          },
        },
      })

      if (authError) {
        // Handle common auth errors
        if (authError.message.includes('already registered')) {
          setGeneralError('This email is already in use. Please log in or use a different email.')
        } else if (authError.message.includes('Password')) {
          setGeneralError('Password is too weak. Please choose a stronger password.')
        } else {
          setGeneralError(authError.message)
        }
        setIsLoading(false)
        return
      }

      if (!authData.user) {
        setGeneralError('Failed to create account. Please try again.')
        setIsLoading(false)
        return
      }

      // Step 2: Create profile in profiles table
      // Note: email is stored in auth.users, not in profiles table
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          full_name: validatedData.fullName,
        })

      if (profileError) {
        setGeneralError('Failed to create profile. Please contact support.')
        console.error('Profile creation error:', profileError)
        setIsLoading(false)
        return
      }

      // Step 3: Get role_id from roles table
      const { data: roleData, error: roleLookupError } = await supabase
        .from('roles')
        .select('id')
        .eq('name', validatedData.role)
        .single()

      if (roleLookupError || !roleData) {
        setGeneralError('Failed to find role. Please contact support.')
        console.error('Role lookup error:', roleLookupError)
        setIsLoading(false)
        return
      }

      // Step 4: Assign role in profile_roles table
      const { error: roleError } = await supabase
        .from('profile_roles')
        .insert({
          user_id: authData.user.id,
          role_id: roleData.id,
        })

      if (roleError) {
        setGeneralError('Failed to assign role. Please contact support.')
        console.error('Role assignment error:', roleError)
        setIsLoading(false)
        return
      }

      // Step 5: Redirect based on role
      if (validatedData.role === 'student') {
        // Students need age verification (Story 2.3)
        router.push('/onboarding/age-verification')
      } else if (validatedData.role === 'teacher') {
        router.push('/dashboard/teacher')
      } else if (validatedData.role === 'parent') {
        router.push('/dashboard/parent')
      } else if (validatedData.role === 'professional') {
        router.push('/dashboard/professional')
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        // Handle Zod validation errors
        const zodError = error as any
        const fieldErrors: Partial<Record<keyof SignupFormData, string>> = {}
        zodError.errors?.forEach((err: any) => {
          if (err.path && err.path.length > 0) {
            fieldErrors[err.path[0] as keyof SignupFormData] = err.message
          }
        })
        setErrors(fieldErrors)
      } else {
        setGeneralError('An unexpected error occurred. Please try again.')
        console.error('Signup error:', error)
      }
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="text-4xl font-bold text-indigo-600">AI Made for All</div>
          </div>
          <CardTitle className="text-2xl font-bold">Join AI Made for All</CardTitle>
          <CardDescription>Start your AI literacy journey today</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* General Error Message */}
            {generalError && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {generalError}
              </div>
            )}

            {/* Full Name */}
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="John Doe"
                value={formData.fullName}
                onChange={handleChange}
                aria-invalid={!!errors.fullName}
                aria-describedby={errors.fullName ? 'fullName-error' : undefined}
              />
              {errors.fullName && (
                <p id="fullName-error" className="text-sm text-red-600">
                  {errors.fullName}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
              {errors.email && (
                <p id="email-error" className="text-sm text-red-600">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Min. 8 characters"
                value={formData.password}
                onChange={handleChange}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'password-error' : undefined}
              />
              <p className="text-xs text-gray-500">Min. 8 characters</p>
              {errors.password && (
                <p id="password-error" className="text-sm text-red-600">
                  {errors.password}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Re-enter password"
                value={formData.confirmPassword}
                onChange={handleChange}
                aria-invalid={!!errors.confirmPassword}
                aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
              />
              {errors.confirmPassword && (
                <p id="confirmPassword-error" className="text-sm text-red-600">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            {/* Role Selection */}
            <div className="space-y-3">
              <Label>I am a...</Label>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => handleRoleChange('student')}
                  className={`w-full p-3 text-left border-2 rounded-lg transition-colors ${
                    formData.role === 'student'
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  aria-pressed={formData.role === 'student'}
                >
                  <div className="font-medium">Student</div>
                  <div className="text-sm text-gray-600">Learning AI concepts</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleChange('teacher')}
                  className={`w-full p-3 text-left border-2 rounded-lg transition-colors ${
                    formData.role === 'teacher'
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  aria-pressed={formData.role === 'teacher'}
                >
                  <div className="font-medium">Teacher</div>
                  <div className="text-sm text-gray-600">Teaching AI literacy</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleChange('parent')}
                  className={`w-full p-3 text-left border-2 rounded-lg transition-colors ${
                    formData.role === 'parent'
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  aria-pressed={formData.role === 'parent'}
                >
                  <div className="font-medium">Parent</div>
                  <div className="text-sm text-gray-600">Supporting my child&apos;s learning</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleChange('professional')}
                  className={`w-full p-3 text-left border-2 rounded-lg transition-colors ${
                    formData.role === 'professional'
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  aria-pressed={formData.role === 'professional'}
                >
                  <div className="font-medium">Professional</div>
                  <div className="text-sm text-gray-600">Advancing my career with AI</div>
                </button>
              </div>
              {errors.role && (
                <p className="text-sm text-red-600">{errors.role}</p>
              )}
            </div>

            {/* Submit Button */}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center">
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <Link href="/login" className="text-indigo-600 hover:underline font-medium">
              Log in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
