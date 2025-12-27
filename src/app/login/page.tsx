'use client'

/**
 * Login Page (Story 2.6: User Login Flow & Authentication)
 */

import { useState } from 'react'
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
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Shield, Sparkles, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react'

// Define schema locally to allow for easy adjustments and type safety within the component
const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
})

type LoginFormData = z.infer<typeof loginSchema>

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
    const { name, value, type } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    if (errors[name as keyof LoginFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const handleCheckboxChange = (checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      rememberMe: checked,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setGeneralError('')
    setErrors({})
    setIsLoading(true)

    try {
      const validatedData = loginSchema.parse(formData)

      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: validatedData.email,
        password: validatedData.password,
      })

      if (authError || !authData.user) {
        setGeneralError('Invalid email or password. Please try again.')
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
        setGeneralError('An unexpected error occurred. Please try again.')
        console.error(error)
      }
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100/40 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100/40 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="w-full max-w-md px-4">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-4 group transition-transform hover:scale-105">
            <Sparkles className="w-8 h-8 text-primary animate-bounce-slow" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Welcome Back</h1>
          <p className="text-neutral-500 mt-2">Continue your AI learning journey today</p>
        </div>

        <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white/80 backdrop-blur-xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">Log In</CardTitle>
            <CardDescription>Enter your credentials to access your account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {generalError && (
                <div className="p-3 text-sm text-red-600 bg-red-50/50 border border-red-100 rounded-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full flex-shrink-0" />
                  {generalError}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative group">
                  <div className="absolute left-3 top-3 text-neutral-400 group-focus-within:text-primary transition-colors">
                    <Mail className="w-4 h-4" />
                  </div>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="pl-10 bg-neutral-50/50 border-neutral-200 focus:bg-white transition-all rounded-xl py-6"
                    aria-invalid={!!errors.email}
                  />
                </div>
                {errors.email && <p className="text-xs text-red-500 ml-1">{errors.email}</p>}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    href="/reset-password"
                    className="text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative group">
                  <div className="absolute left-3 top-3 text-neutral-400 group-focus-within:text-primary transition-colors">
                    <Lock className="w-4 h-4" />
                  </div>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    className="pl-10 bg-neutral-50/50 border-neutral-200 focus:bg-white transition-all rounded-xl py-6"
                    aria-invalid={!!errors.password}
                  />
                </div>
                {errors.password && <p className="text-xs text-red-500 ml-1">{errors.password}</p>}
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="rememberMe"
                  checked={formData.rememberMe}
                  onCheckedChange={(checked) => handleCheckboxChange(checked as boolean)}
                  className="rounded-md border-neutral-300 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label htmlFor="rememberMe" className="text-sm font-normal text-neutral-600 cursor-pointer select-none">
                  Remember me for 30 days
                </Label>
              </div>

              <Button type="submit" className="w-full py-6 text-base font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-primary/20 active:scale-[0.98]" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Logging in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-neutral-100"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="px-3 bg-white/80 text-neutral-400 font-medium">
                  Don't have an account?
                </span>
              </div>
            </div>

            <Button variant="outline" className="w-full py-6 font-semibold border-neutral-200 hover:bg-neutral-50 rounded-xl transition-all" asChild>
              <Link href="/signup">
                Create Free Account
              </Link>
            </Button>
          </CardContent>
        </Card>

        <p className="mt-8 text-center text-xs text-neutral-400">
          By continuing, you agree to our{' '}
          <Link href="/terms" className="underline hover:text-neutral-600">Terms of Service</Link>
          {' '}and{' '}
          <Link href="/privacy" className="underline hover:text-neutral-600">Privacy Policy</Link>.
        </p>
      </div>
    </div>
  )
}
