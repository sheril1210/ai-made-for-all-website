'use client'

/**
 * Password Reset Request Page (Story 2.7)
 *
 * This page allows users to request a password reset by:
 * - Entering their email address
 * - Sending a password reset link via Supabase Auth
 * - Showing confirmation message (doesn't reveal if email exists)
 *
 * Flow:
 * 1. User enters email
 * 2. Supabase sends reset email with magic link
 * 3. User clicks link → redirected to update password page
 * 4. User creates new password
 * 5. All sessions invalidated for security
 */

import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase/client'
import { passwordResetRequestSchema } from '@/lib/validations/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors('')
    setIsLoading(true)

    try {
      // Validate email
      const validatedData = passwordResetRequestSchema.parse({ email })

      // Send password reset email
      const { error } = await supabase.auth.resetPasswordForEmail(validatedData.email, {
        redirectTo: `${window.location.origin}/update-password`,
      })

      if (error) {
        // Don't reveal if email exists (security)
        console.error('Password reset error:', error)
      }

      // Always show success message (don't reveal if email exists)
      setEmailSent(true)
      setIsLoading(false)
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        const zodError = error as any
        if (zodError.errors && zodError.errors.length > 0) {
          setErrors(zodError.errors[0].message)
        }
      } else {
        setErrors('An unexpected error occurred. Please try again.')
        console.error('Reset password error:', error)
      }
      setIsLoading(false)
    }
  }

  if (emailSent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-green-600"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
            </div>
            <CardTitle className="text-2xl font-bold">Check Your Email</CardTitle>
            <CardDescription>
              If an account exists with that email, you'll receive a password reset link shortly.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm text-gray-600 space-y-2">
              <p>Didn't receive the email?</p>
              <ul className="ml-4 list-disc space-y-1">
                <li>Check your spam folder</li>
                <li>Try again in a few minutes</li>
                <li>Contact support if issues persist</li>
              </ul>
            </div>
            <Link href="/login">
              <Button variant="outline" className="w-full">
                Back to Login
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="text-4xl font-bold text-indigo-600">AI Made for All</div>
          </div>
          <CardTitle className="text-2xl font-bold">Reset Your Password</CardTitle>
          <CardDescription>
            Enter your email address and we'll send you a link to reset your password.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (errors) setErrors('')
                }}
                aria-invalid={!!errors}
                aria-describedby={errors ? 'email-error' : undefined}
              />
              {errors && (
                <p id="email-error" className="text-sm text-red-600">
                  {errors}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </Button>

            {/* Back to Login */}
            <div className="text-center">
              <Link href="/login" className="text-sm text-indigo-600 hover:underline">
                Remember your password? Sign in
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
