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
  Calendar,
  Info
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormErrorSummary,
} from '@/components/ui/form'

type SignupStep = 'role' | 'details'

export default function SignupPage() {
  const router = useRouter()
  const [step, setStep] = useState<SignupStep>('role')
  const [isLoading, setIsLoading] = useState(false)
  const [generalError, setGeneralError] = useState<string>('')

  const form = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    mode: 'onBlur',
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      fullName: '',
      role: 'student',
    },
  })

  // Synchronize form role when it changes in the steps
  const handleRoleSelect = (role: SignupFormData['role']) => {
    form.setValue('role', role)
    setStep('details')
  }

  const onSubmit = async (data: SignupFormData) => {
    setGeneralError('')
    setIsLoading(true)

    try {
      // Step 1: Create user in Supabase Auth
      const normalizedEmail = data.email.toLowerCase().trim();
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password: data.password,
        options: {
          data: {
            full_name: data.fullName,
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
          full_name: data.fullName,
          email: normalizedEmail,
          account_status:
            data.role === 'student'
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
        .eq('name', data.role)
        .single()

      if (roleData) {
        await supabase
          .from('profile_roles')
          .insert({
            user_id: authData.user.id,
            role_id: roleData.id,
          })
      }

      // Step 4: Send welcome email
      try {
        await fetch('/api/auth/welcome', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: normalizedEmail,
            name: data.fullName,
            role: data.role,
          }),
        });
      } catch (emailErr) {
        console.error('Failed to send welcome email:', emailErr);
      }

      // Redirect based on role
      if (data.role === 'student') {
        router.push('/onboarding/age-verification')
      } else if (data.role === 'teacher') {
        router.push('/teacher/dashboard')
      } else if (data.role === 'admin') {
        router.push('/admin/users')
      } else if (data.role === 'parent') {
        router.push('/dashboard/parent')
      } else if (data.role === 'professional') {
        router.push('/my-learning/analytics')
      } else {
        router.push('/dashboard')
      }

    } catch (error: any) {
      setGeneralError('An unexpected error occurred. Please try again.')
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
                {step === 'role' ? 'Select the role that fits you best' : `Signing up as a ${form.watch('role')}`}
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
                      aria-label={`Select ${role.title} role: ${role.desc}`}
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
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormErrorSummary />
                    
                    {generalError && (
                      <div 
                        className="p-3 text-sm text-red-700 bg-red-50 border border-red-100 rounded-xl animate-in fade-in slide-in-from-top-1"
                        role="alert"
                        aria-live="polite"
                      >
                        {generalError}
                      </div>
                    )}

                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel required>Full Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Jane Doe"
                              className="bg-neutral-50 border-neutral-200 focus:bg-white rounded-xl h-14 px-4"
                              autoComplete="name"
                              required
                              aria-required="true"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage success={!fieldState.error && !!field.value ? "Looks good!" : undefined} />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel required>Email Address</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="jane@example.com"
                              className="bg-neutral-50 border-neutral-200 focus:bg-white rounded-xl h-14 px-4"
                              autoComplete="email"
                              required
                              aria-required="true"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage success={!fieldState.error && !!field.value ? "Valid email address" : undefined} />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="password"
                        render={({ field, fieldState }) => (
                          <FormItem>
                            <FormLabel required>Password</FormLabel>
                            <FormControl>
                              <Input
                                type="password"
                                placeholder="••••••••"
                                className="bg-neutral-50 border-neutral-200 focus:bg-white rounded-xl h-14 px-4"
                                autoComplete="new-password"
                                required
                                aria-required="true"
                                {...field}
                              />
                            </FormControl>
                            <FormDescription className="flex items-center gap-1 mt-1">
                              <Info className="h-3 w-3" /> Must be at least 8 characters
                            </FormDescription>
                            <FormMessage success={!fieldState.error && !!field.value ? "Secure password" : undefined} />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="confirmPassword"
                        render={({ field, fieldState }) => (
                          <FormItem>
                            <FormLabel required>Confirm</FormLabel>
                            <FormControl>
                              <Input
                                type="password"
                                placeholder="••••••••"
                                className="bg-neutral-50 border-neutral-200 focus:bg-white rounded-xl h-14 px-4"
                                autoComplete="new-password"
                                required
                                aria-required="true"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage success={!fieldState.error && !!field.value ? "Passwords match" : undefined} />
                          </FormItem>
                        )}
                      />
                    </div>

                    {form.watch('role') === 'student' && (
                      <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl flex gap-3 text-sm text-blue-900 font-medium">
                        <Calendar className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                        <p>Note: Students will be asked to verify their age in the next step to ensure safe learning.</p>
                      </div>
                    )}

                    <Button 
                      type="submit" 
                      className="w-full h-14 text-base font-bold rounded-xl hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-[0.98]" 
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" /> Creating Account...</>
                      ) : (
                        'Create Account'
                      )}
                    </Button>
                  </form>
                </Form>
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
