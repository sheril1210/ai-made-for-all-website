'use client'

/**
 * Student Age Verification Page (Story 2.3)
 *
 * This page collects student's date of birth to:
 * - Calculate age and assign age group (10-13, 14-17, 18-22)
 * - Create student record in database
 * - Determine if parental consent is required (under 13)
 * - Route to appropriate next step
 *
 * Flow:
 * 1. Student enters date of birth
 * 2. Age is validated and age group calculated
 * 3. Student record created in students table
 * 4. If under 13 → redirect to parental consent (Story 2.4)
 * 5. If 13+ → redirect to student dashboard
 */

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { studentAgeVerificationSchema, StudentAgeVerificationData } from '@/lib/validations/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function AgeVerificationPage() {
  const router = useRouter()
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [errors, setErrors] = useState<string>('')
  const [generalError, setGeneralError] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    // Get current user
    const fetchUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push('/login')
        return
      }

      setUserId(user.id)

      // Check if already has student record
      const { data: studentData } = await supabase
        .from('students')
        .select('id')
        .eq('id', user.id)
        .is('deleted_at', null)
        .single()

      if (studentData) {
        // Already verified, redirect to dashboard
        router.push('/dashboard/student')
      }
    }

    fetchUser()
  }, [router])

  const calculateAgeGroup = (dob: string): '10-13' | '14-17' | '18-22' => {
    const birthDate = new Date(dob)
    const today = new Date()
    const age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    const adjustedAge =
      monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate()) ? age - 1 : age

    if (adjustedAge >= 10 && adjustedAge <= 13) {
      return '10-13'
    } else if (adjustedAge >= 14 && adjustedAge <= 17) {
      return '14-17'
    } else {
      return '18-22'
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setGeneralError('')
    setErrors('')
    setIsLoading(true)

    try {
      if (!userId) {
        setGeneralError('User not found. Please log in again.')
        setIsLoading(false)
        return
      }

      // Validate date of birth
      const validatedData = studentAgeVerificationSchema.parse({ dateOfBirth })

      // Calculate age group
      const ageGroup = calculateAgeGroup(validatedData.dateOfBirth)

      // Create student record
      const { error: studentError } = await supabase.from('students').insert({
        id: userId,
        date_of_birth: validatedData.dateOfBirth,
        age_group: ageGroup,
      })

      if (studentError) {
        setGeneralError('Failed to save age verification. Please try again.')
        console.error('Student creation error:', studentError)
        setIsLoading(false)
        return
      }

      // Route based on age group
      if (ageGroup === '10-13') {
        // Under 13: requires parental consent (Story 2.4)
        router.push('/onboarding/parental-consent')
      } else {
        // 13+: can access platform directly
        router.push('/dashboard/student')
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        // Handle Zod validation errors
        const zodError = error as any
        if (zodError.errors && zodError.errors.length > 0) {
          setErrors(zodError.errors[0].message)
        }
      } else {
        setGeneralError('An unexpected error occurred. Please try again.')
        console.error('Age verification error:', error)
      }
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold">Age Verification</CardTitle>
          <CardDescription>
            We need to verify your age to show you age-appropriate content and ensure COPPA compliance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* General Error Message */}
            {generalError && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {generalError}
              </div>
            )}

            {/* Info Message */}
            <div className="p-3 text-sm text-blue-600 bg-blue-50 border border-blue-200 rounded-md">
              <p className="font-medium">Why we ask for your date of birth:</p>
              <ul className="mt-2 ml-4 list-disc space-y-1 text-xs">
                <li>Show you age-appropriate learning content</li>
                <li>Ensure COPPA compliance for users under 13</li>
                <li>Provide better educational experience</li>
              </ul>
            </div>

            {/* Date of Birth */}
            <div className="space-y-2">
              <Label htmlFor="dateOfBirth">Date of Birth</Label>
              <Input
                id="dateOfBirth"
                name="dateOfBirth"
                type="date"
                value={dateOfBirth}
                onChange={(e) => {
                  setDateOfBirth(e.target.value)
                  if (errors) setErrors('')
                }}
                max={new Date().toISOString().split('T')[0]}
                aria-invalid={!!errors}
                aria-describedby={errors ? 'dateOfBirth-error' : undefined}
              />
              <p className="text-xs text-gray-500">You must be between 10 and 22 years old to use this platform</p>
              {errors && (
                <p id="dateOfBirth-error" className="text-sm text-red-600">
                  {errors}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Verifying...' : 'Continue Registration'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
