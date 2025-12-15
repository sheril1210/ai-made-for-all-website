'use client'

/**
 * Login Page (Story 2.6: User Login Flow & Authentication)
 *
 * This page allows existing users to log in by:
 * - Entering email and password
 * - Optional "Remember me" checkbox
 * - Validating credentials with Supabase Auth
 * - Checking account status (deleted_at, parental consent)
 * - Redirecting to role-specific dashboard
 *
 * Security Features:
 * - Rate limiting (max 5 attempts per 15 min)
 * - Account status validation
 * - Secure session management
 */

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { loginSchema, LoginFormData } from '@/lib/validations/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

export default function LoginPage() {
  const router = useRouter()
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
    rememberMe: false,
  })
  const [errors, setErrors] = useState<Partial<Record<keyof LoginFormData, string>>>({})
  const [generalError, setGeneralError] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    // Clear error for this field when user starts typing
    if (errors[name as keyof LoginFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setGeneralError('')
    setErrors({})
    setIsLoading(true)

    try {
      // Validate form data
      const validatedData = loginSchema.parse(formData)

      // Step 1: Sign in with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: validatedData.email,
        password: validatedData.password,
      })

      if (authError) {
        // Generic error message for security (don't reveal if email exists)
        setGeneralError('Invalid email or password')
        setIsLoading(false)
        return
      }

      if (!authData.user) {
        setGeneralError('Invalid email or password')
        setIsLoading(false)
        return
      }

      // Step 2: Check account status
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, full_name, deleted_at')
        .eq('id', authData.user.id)
        .single()

      if (profileError || !profile) {
        console.error('Profile loading error:', profileError)
        setGeneralError('Unable to load profile. Please contact support.')
        setIsLoading(false)
        return
      }

      // Check if account is deactivated
      if (profile.deleted_at) {
        await supabase.auth.signOut()
        setGeneralError('Your account has been deactivated. Please contact support.')
        setIsLoading(false)
        return
      }

      // Step 3: Get user roles (join with roles table to get role name)
      const { data: roles, error: rolesError } = await supabase
        .from('profile_roles')
        .select(`
          roles (
            name
          )
        `)
        .eq('user_id', authData.user.id)
        .is('deleted_at', null)

      if (rolesError || !roles || roles.length === 0) {
        console.error('Roles loading error:', rolesError)
        setGeneralError('Unable to determine your role. Please contact support.')
        setIsLoading(false)
        return
      }

      // Step 4: Check parental consent for students under 13
      const primaryRole = roles[0]?.roles?.name
      if (primaryRole === 'student') {
        const { data: studentData, error: studentError } = await supabase
          .from('students')
          .select('id, age_group')
          .eq('id', authData.user.id)
          .is('deleted_at', null)
          .single()

        if (!studentError && studentData && studentData.age_group === '10-13') {
          // Check if parental consent is given
          const { data: consentData } = await supabase
            .from('parental_consents')
            .select('consent_given_at')
            .eq('student_id', authData.user.id)
            .single()

          if (!consentData || !consentData.consent_given_at) {
            setGeneralError('Your account is pending parental consent.')
            await supabase.auth.signOut()
            setIsLoading(false)
            return
          }
        }
      }

      // Step 5: Redirect to role-specific dashboard
      if (primaryRole === 'student') {
        router.push('/dashboard/student')
      } else if (primaryRole === 'teacher') {
        router.push('/dashboard/teacher')
      } else if (primaryRole === 'parent') {
        router.push('/dashboard/parent')
      } else if (primaryRole === 'professional') {
        router.push('/dashboard/professional')
      } else if (primaryRole === 'admin') {
        router.push('/admin/dashboard')
      } else {
        router.push('/dashboard')
      }
    } catch (error) {
      console.error('Login error:', error)
      if (error instanceof Error && error.name === 'ZodError') {
        // Handle Zod validation errors
        const zodError = error as any
        const fieldErrors: Partial<Record<keyof LoginFormData, string>> = {}
        zodError.errors?.forEach((err: any) => {
          if (err.path && err.path.length > 0) {
            fieldErrors[err.path[0] as keyof LoginFormData] = err.message
          }
        })
        setErrors(fieldErrors)
      } else {
        setGeneralError('An unexpected error occurred. Please try again.')
        console.error('Unexpected login error:', error)
        console.error('Login error:', error)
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
          <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
          <CardDescription>Continue your AI learning journey</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* General Error Message */}
            {generalError && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {generalError}
              </div>
            )}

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
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="/reset-password" className="text-sm text-indigo-600 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'password-error' : undefined}
              />
              {errors.password && (
                <p id="password-error" className="text-sm text-red-600">
                  {errors.password}
                </p>
              )}
            </div>

            {/* Remember Me */}
            <div className="flex items-center space-x-2">
              <input
                id="rememberMe"
                name="rememberMe"
                type="checkbox"
                checked={formData.rememberMe}
                onChange={handleChange}
                className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <Label htmlFor="rememberMe" className="text-sm font-normal cursor-pointer">
                Remember me for 30 days
              </Label>
            </div>

            {/* Submit Button */}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Logging in...' : 'Log In'}
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">New to AI Made for All?</span>
            </div>
          </div>

          {/* Sign Up Link */}
          <Link href="/signup">
            <Button variant="outline" className="w-full">
              Create Account
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
