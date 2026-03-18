'use client'

/**
 * Sign Up Page (Story 2.2: Multi-Role Registration Flow)
 */

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { signupSchema, SignupFormData } from '@/lib/validations/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  GraduationCap,
  Presentation,
  Users,
  Briefcase,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Loader2,
  CheckCircle2,
  Calendar
} from 'lucide-react'

type SignupStep = 'role' | 'details'

export default function SignupPage() {
  const router = useRouter()
  const [step, setStep] = useState<SignupStep>('role')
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
    if (errors[name as keyof SignupFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const handleRoleSelect = (role: SignupFormData['role']) => {
    setFormData((prev) => ({ ...prev, role }))
    setStep('details')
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
      const normalizedEmail = validatedData.email.toLowerCase().trim();
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password: validatedData.password,
        options: {
          data: {
            full_name: validatedData.fullName,
          },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      })

      if (authError) {
        if (authError.message.includes('already registered')) {
          setGeneralError('This email is already in use. Please log in instead.')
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
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          full_name: validatedData.fullName,
          email: normalizedEmail,
          account_status:
            validatedData.role === 'student'
              ? 'pending_age_verification'
              : 'active',
        })

      if (profileError) {
        setGeneralError('Failed to create profile. Please contact support.')
        setIsLoading(false)
        return
      }

      // Step 3: Assign role
      const { data: roleData } = await supabase
        .from('roles')
        .select('id')
        .eq('name', validatedData.role)
        .single()

      if (roleData) {
        await supabase
          .from('profile_roles')
          .insert({
            user_id: authData.user.id,
            role_id: roleData.id,
          })
      }

      // Step 4: Send welcome email (via internal API to keep SMTP safe)
      try {
        await fetch('/api/auth/welcome', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: normalizedEmail,
            name: validatedData.fullName,
            role: validatedData.role,
          }),
        });
      } catch (emailErr) {
        // We don't block the signup if the welcome email fails, but we log it
        console.error('Failed to send welcome email:', emailErr);
      }

      // Redirect based on role
      if (validatedData.role === 'student') {
        router.push('/onboarding/age-verification')
      } else if (validatedData.role === 'teacher') {
        router.push('/teacher/dashboard')
      } else if (validatedData.role === 'admin') {
        router.push('/admin/users')
      } else if (validatedData.role === 'parent') {
        router.push('/dashboard/parent')
      } else if (validatedData.role === 'professional') {
        router.push('/my-learning/analytics')
      } else {
        router.push('/dashboard')
      }

    } catch (error: any) {
      if (error.name === 'ZodError') {
        const fieldErrors: Partial<Record<keyof SignupFormData, string>> = {}
        error.errors?.forEach((err: any) => {
          if (err.path?.[0]) fieldErrors[err.path[0] as keyof SignupFormData] = err.message
        })
        setErrors(fieldErrors)
      } else {
        setGeneralError('An unexpected error occurred. Please try again.')
      }
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden p-4">
      {/* Background shapes */}
      <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-blue-50/50 rounded-full blur-[100px] -z-10 animate-pulse" />
      <div className="absolute bottom-0 left-0 w-[50%] h-[50%] bg-indigo-50/50 rounded-full blur-[100px] -z-10 animate-pulse" style={{ animationDelay: '3s' }} />

      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Left Side: Branding/Visual */}
        <div className="hidden lg:flex flex-col space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium w-fit">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Join 10,000+ AI Learners</span>
          </div>
          <h1 className="text-5xl font-extrabold tracking-tight text-neutral-900 leading-tight">
            The Future of <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">AI Education</span> <br />
            is Here.
          </h1>
          <p className="text-xl text-neutral-700 max-w-md">
            Personalized learning paths for everyone, from middle school to professional careers.
          </p>

          <div className="space-y-4 pt-8">
            {[
              "Age-appropriate curricula",
              "Interactive AI simulations",
              "Career-ready certifications",
              "Safe & COPPA compliant"
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-secondary" aria-hidden="true" />
                <span className="text-neutral-800 font-medium">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Signup Form */}
        <div className="w-full max-w-md mx-auto">
          <div className="text-center lg:hidden mb-8">
            <p className="text-3xl font-bold">Join AI Made for All</p>
            <p className="text-neutral-700 mt-2">Start your journey today</p>
          </div>

          <Card className="border-none shadow-[0_20px_50px_rgba(0,0,0,0.08)] bg-white/90 backdrop-blur-xl">
            <CardHeader>
              <div className="flex items-center justify-between mb-2">
                {step === 'details' && (
                  <button
                    onClick={() => setStep('role')}
                    className="flex items-center text-sm text-neutral-500 hover:text-primary transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4 mr-1" aria-hidden="true" />
                    Back
                  </button>
                )}
                <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                  {step === 'role' ? 'Step 1 of 2' : 'Step 2 of 2'}
                </div>
              </div>
              <CardTitle className="text-2xl font-bold">
                {step === 'role' ? "I'm joining as a..." : 'Create your account'}
              </CardTitle>
              <CardDescription>
                {step === 'role' ? 'Select the role that fits you best' : `Signing up as a ${formData.role}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {step === 'role' ? (
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { id: 'student', title: 'Student', desc: 'Learning AI concepts', icon: GraduationCap, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { id: 'teacher', title: 'Teacher', desc: 'Educating others', icon: Presentation, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { id: 'parent', title: 'Parent', desc: 'Supporting my child', icon: Users, color: 'text-green-600', bg: 'bg-green-50' },
                    { id: 'professional', title: 'Professional', desc: 'Advancing career', icon: Briefcase, color: 'text-amber-600', bg: 'bg-amber-50' }
                  ].map((role) => (
                    <button
                      key={role.id}
                      onClick={() => handleRoleSelect(role.id as any)}
                      className="flex items-center p-4 border-2 border-neutral-100 rounded-2xl hover:border-primary hover:bg-primary/[0.02] transition-all group text-left"
                    >
                      <div className={`p-3 rounded-xl ${role.bg} ${role.color} mr-4 transition-transform group-hover:scale-110`}>
                        <role.icon className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <div className="flex-1">
                        <div className="font-bold text-neutral-900">{role.title}</div>
                        <div className="text-xs text-neutral-600">{role.desc}</div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-primary transition-colors" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {generalError && (
                    <div 
                      className="p-3 text-sm text-red-700 bg-red-50 border border-red-100 rounded-xl animate-in fade-in slide-in-from-top-1"
                      role="alert"
                      aria-live="polite"
                    >
                      {generalError}
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      name="fullName"
                      placeholder="Jane Doe"
                      value={formData.fullName}
                      onChange={handleChange}
                      className="bg-neutral-50 border-neutral-200 focus:bg-white rounded-xl py-6"
                      autoComplete="name"
                      aria-invalid={!!errors.fullName}
                      aria-describedby={errors.fullName ? "fullName-error" : undefined}
                    />
                    {errors.fullName && <p id="fullName-error" className="text-xs text-red-600 font-bold">{errors.fullName}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="jane@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      className="bg-neutral-50 border-neutral-200 focus:bg-white rounded-xl py-6"
                      autoComplete="email"
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? "email-signup-error" : undefined}
                    />
                    {errors.email && <p id="email-signup-error" className="text-xs text-red-600 font-bold">{errors.email}</p>}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={handleChange}
                        className="bg-neutral-50 border-neutral-200 focus:bg-white rounded-xl py-6"
                        autoComplete="new-password"
                        aria-invalid={!!errors.password}
                        aria-describedby={errors.password ? "password-signup-error" : undefined}
                      />
                      {errors.password && <p id="password-signup-error" className="text-xs text-red-600 font-bold">{errors.password}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm</Label>
                      <Input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        placeholder="••••••••"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="bg-neutral-50 border-neutral-200 focus:bg-white rounded-xl py-6"
                        autoComplete="new-password"
                        aria-invalid={!!errors.confirmPassword}
                        aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
                      />
                      {errors.confirmPassword && <p id="confirmPassword-error" className="text-xs text-red-600 font-bold">{errors.confirmPassword}</p>}
                    </div>
                  </div>

                  {formData.role === 'student' && (
                    <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl flex gap-3 text-sm text-blue-900 font-medium">
                      <Calendar className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                      <p>Note: Students will be asked to verify their age in the next step to ensure safe learning.</p>
                    </div>
                  )}

                  <Button type="submit" className="w-full py-6 text-base font-bold rounded-xl hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-[0.98]" disabled={isLoading}>
                    {isLoading ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" /> Creating Account...</>
                    ) : (
                      'Create Account'
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          <footer className="mt-8 text-center text-sm text-neutral-700">
            Already have an account?{' '}
            <Link href="/login" className="text-primary font-bold hover:underline underline-offset-4">Log in</Link>
          </footer>
        </div>
      </div>
    </div>
  )
}
