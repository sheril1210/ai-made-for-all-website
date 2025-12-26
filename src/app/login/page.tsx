'use client'

/**
 * Login Page (Story 2.6: User Login Flow & Authentication)
 */

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

// Define schema locally to allow for easy adjustments and type safety within the component
const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
})

type LoginFormData = z.infer<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  // Hydration fix: Mount check
  const [mounted, setMounted] = useState(false)
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
    rememberMe: false,
  })
  const [errors, setErrors] = useState<Partial<Record<keyof LoginFormData, string>>>({})
  const [generalError, setGeneralError] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)

  // Prevent hydration mismatch by only rendering after mount
  useEffect(() => {
    setMounted(true)
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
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
      const validatedData = loginSchema.parse(formData)

      console.log('LOGIN SUBMIT FIRED')
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: validatedData.email,
        password: validatedData.password,
      })

      if (authError || !authData.user) {
        setGeneralError('Invalid email or password')
        setIsLoading(false)
        return
      }

      // Load profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, account_status, deleted_at')
        .eq('id', authData.user.id)
        .single()

      if (profileError || !profile) {
        setGeneralError('Unable to load profile. Please contact support.')
        setIsLoading(false)
        return
      }

      if (profile.deleted_at) {
        await supabase.auth.signOut()
        setGeneralError('Your account has been deactivated.')
        setIsLoading(false)
        return
      }

      if (profile.account_status === 'pending_age_verification') {
        router.push('/onboarding/age-verification')
        return
      }

      if (profile.account_status === 'pending_parental_consent') {
        router.push('/onboarding/parental-consent')
        return
      }

      // Get roles
      const { data: roles, error: rolesError } = await supabase
        .from('profile_roles')
        .select('roles(name)')
        .eq('user_id', authData.user.id)
        .is('deleted_at', null)

      if (rolesError) {
        setGeneralError('Unable to determine your role.')
        setIsLoading(false)
        return
      }

      const primaryRole = (roles?.[0] as any)?.roles?.name || ''

      if (primaryRole === 'student') router.push('/dashboard/student')
      else if (primaryRole === 'teacher') router.push('/dashboard/teacher')
      else if (primaryRole === 'parent') router.push('/dashboard/parent')
      else if (primaryRole === 'professional') router.push('/dashboard/professional')
      else if (primaryRole === 'admin') router.push('/admin/dashboard')
      else router.push('/dashboard')

    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Partial<Record<keyof LoginFormData, string>> = {}
        error.errors.forEach((err) => {
          if (err.path[0]) fieldErrors[err.path[0] as keyof LoginFormData] = err.message
        })
        setErrors(fieldErrors)
      } else {
        setGeneralError('An unexpected error occurred.')
        console.error(error)
      }
      setIsLoading(false)
    }
  }

  // Prevent flash of incorrect content during hydration
  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        {/* Render a static loading state or empty div to match server HTML structure implicitly */}
        <div className="w-full max-w-md bg-white rounded-lg shadow-sm h-[600px] animate-pulse"></div>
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
          <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
          <CardDescription>Continue your AI learning journey</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {generalError && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {generalError}
              </div>
            )}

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
              />
              {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  href="/reset-password"
                  className="text-sm text-indigo-600 hover:underline"
                >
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
              />
              {errors.password && <p className="text-sm text-red-600">{errors.password}</p>}
            </div>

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

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Logging in...' : 'Log In'}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">
                New to AI Made for All?
              </span>
            </div>
          </div>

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
