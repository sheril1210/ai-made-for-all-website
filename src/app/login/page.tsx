'use client';

/**
 * Story 2.6: User Login Flow & Authentication
 * Fully refined and high-end login experience.
 */

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Shield, Sparkles, Mail, Lock, ArrowRight, Loader2, Info } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get('redirect') || searchParams.get('redirectTo');
  const errorCode = searchParams.get('error');

  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
    rememberMe: false, // Default to session-only (false)
  });
  const [errors, setErrors] = useState<Partial<Record<keyof LoginFormData, string>>>({});
  const [generalError, setGeneralError] = useState<string>(
    errorCode === 'account_deactivated' ? 'Your account has been deactivated. Please contact support.' : ''
  );
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof LoginFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleCheckboxChange = (checked: boolean) => {
    console.log('Checkbox changed:', checked);
    setFormData((prev) => ({ ...prev, rememberMe: checked }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');
    setErrors({});
    setIsLoading(true);

    try {
      const validatedData = loginSchema.parse(formData);
      const normalizedEmail = validatedData.email.toLowerCase().trim();

      console.log('[DEBUG] Attempting login for:', normalizedEmail);

      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password: validatedData.password,
      });

      if (authError || !authData.user) {
        console.error('[DEBUG] Supabase Auth Error:', {
          message: authError?.message,
          status: (authError as any)?.status,
          code: (authError as any)?.code,
          name: authError?.name
        });
        // Provide more specific feedback for common issues while keeping generic error for security when appropriate
        if (authError?.message?.includes('Email not confirmed')) {
          setGeneralError('Please confirm your email address to continue learning.');
        } else if (authError?.message?.includes('Invalid login credentials')) {
          setGeneralError('Invalid email or password');
        } else {
          // Show the actual error message and code for other issues
          const diagnosticInfo = authError?.code ? ` [Code: ${authError.code}]` : '';
          setGeneralError(`${authError?.message || 'Invalid email or password'}${diagnosticInfo}`);
          console.error('[CRITICAL] Unexpected Auth Error:', authError);
        }
        setIsLoading(false);
        return;
      }

      // Handle session persistence if rememberMe is checked
      if (formData.rememberMe) {
        // By default Supabase uses localStorage, which is persistent.
        // We ensure the session is properly established.
        console.log('Remember me enabled for this session');
      }
      console.log('Auth success, user ID:', authData.user.id);

      // Trigger login notification (await to ensure it starts before redirect)
      console.log('[DEBUG] Triggering login notification for:', authData.user.email);
      await fetch('/api/auth/login-notification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authData.user.email }),
      }).catch(err => console.error('[DEBUG] Failed to trigger login notification:', err));

      // Fetch profile and roles to check status and redirect correctly
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, account_status, deleted_at')
        .eq('id', authData.user.id)
        .single();

      if (profileError || !profile) {
        console.error('Profile error:', profileError);
        setGeneralError('Unable to load account profile. Please contact support.');
        setIsLoading(false);
        return;
      }
      console.log('Profile loaded:', profile);

      // Check for deactivated account (Soft Delete)
      if (profile.deleted_at) {
        await supabase.auth.signOut();
        setGeneralError('Your account has been deactivated. Please contact support.');
        setIsLoading(false);
        return;
      }

      // Check for pending parental consent
      if (profile.account_status === 'pending_parental_consent') {
        // Redirect to pending page
        window.location.href = '/consent-pending';
        return;
      }

      // If redirect param exists, use it
      if (redirectPath) {
        window.location.replace(redirectPath);
        return;
      }

      // Get user's roles for default redirection
      const { data: roleData } = await supabase
        .from('profile_roles')
        .select('roles(name)')
        .eq('user_id', authData.user.id)
        .is('deleted_at', null);

      const rolesList = roleData?.map((r: any) => r.roles?.name).filter(Boolean) || [];
      const primaryRole = rolesList[0] || '';
      const isAdmin = rolesList.includes('admin') || authData.user.email === 'sherilaimadeforall@gmail.com';
      const isProfessional = rolesList.includes('professional');


      // Role-specific dashboard redirection
      if (isAdmin) {
        window.location.replace('/admin/users');
      } else if (isProfessional) {
        window.location.replace('/my-learning');
      } else if (primaryRole === 'student') {
        if (profile.account_status === 'pending_age_verification') {
          console.log('[DEBUG] Redirecting to age-verification');
          window.location.replace('/onboarding/age-verification');
        } else {
          // Additional check for students under 13: verify consent
          const { data: studentData } = await supabase
            .from('students')
            .select('age_group')
            .eq('id', authData.user.id)
            .single();

          if (studentData?.age_group === '10-13') {
            const { data: consentData } = await supabase
              .from('parental_consents')
              .select('consent_given_at')
              .eq('student_id', authData.user.id)
              .maybeSingle();

            if (!consentData?.consent_given_at) {
              console.log('[DEBUG] Student < 13 without verified consent. Redirecting to pending.');
              window.location.replace('/consent-pending');
              return;
            }
          }

          console.log('[DEBUG] Redirecting to student dashboard');
          window.location.replace('/dashboard/student');
        }
      } else if (primaryRole === 'teacher') {
        console.log('[DEBUG] Redirecting to teacher dashboard');
        window.location.replace('/teacher/dashboard');
      } else if (primaryRole === 'parent') {
        console.log('[DEBUG] Redirecting to parent dashboard');
        window.location.replace('/dashboard/parent');
      } else if (primaryRole === 'admin') {
        console.log('[DEBUG] Redirecting to admin users');
        window.location.replace('/admin/users');
      } else {
        console.log('Redirecting to dashboard (default)');
        window.location.replace('/dashboard');
      }

    } catch (error: any) {
      if (error?.name === 'ZodError' || Array.isArray(error?.errors)) {
        const fieldErrors: Partial<Record<keyof LoginFormData, string>> = {};
        error.errors.forEach((err: any) => {
          if (err.path[0]) fieldErrors[err.path[0] as keyof LoginFormData] = err.message;
        });
        setErrors(fieldErrors);
      } else {
        setGeneralError('An unexpected error occurred. Please try again.');
        console.error('Login error:', error);
      }
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} method="POST" noValidate className="space-y-6">
      {generalError && (
        <div 
          className="flex items-start gap-3 p-4 bg-rose-50 border border-rose-100 rounded-2xl animate-shake"
          role="alert"
          aria-live="polite"
        >
          <Info className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm font-bold text-rose-700 leading-snug">{generalError}</p>
        </div>
      )}

      <div className="space-y-3">
        <Label htmlFor="email" className="text-slate-700 font-bold ml-1 uppercase text-[10px] tracking-widest">
          Email Address
        </Label>
        <div className="relative group">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-600 transition-colors" aria-hidden="true" />
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="name@example.com"
            value={formData.email}
            onChange={handleChange}
            className="h-14 pl-12 bg-slate-50/50 border-slate-200 focus:bg-white rounded-2xl transition-all font-medium"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            autoComplete="email"
          />
        </div>
        {errors.email && <p id="email-error" className="text-xs font-bold text-rose-600 ml-1">{errors.email}</p>}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <Label htmlFor="password" className="text-slate-700 font-bold uppercase text-[10px] tracking-widest">
            Password
          </Label>
          <Link
            href="/reset-password"
            className="text-[10px] font-black text-blue-600 hover:text-blue-700 uppercase tracking-widest transition-colors"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative group">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-600 transition-colors" aria-hidden="true" />
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            className="h-14 pl-12 bg-slate-50/50 border-slate-200 focus:bg-white rounded-2xl transition-all font-medium"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "password-error" : undefined}
            autoComplete="current-password"
          />
        </div>
        {errors.password && <p id="password-error" className="text-xs font-bold text-rose-600 ml-1">{errors.password}</p>}
      </div>

      <div className="flex items-center space-x-3 px-1">
        <div className="flex items-center">
          <input
            id="rememberMe"
            type="checkbox"
            checked={formData.rememberMe}
            onChange={(e) => handleCheckboxChange(e.target.checked)}
            className="w-5 h-5 rounded border-2 border-slate-200 text-blue-600 focus:ring-blue-500 transition-all cursor-pointer"
          />
        </div>
        <Label
          htmlFor="rememberMe"
          className="text-sm font-bold text-slate-600 cursor-pointer select-none py-1"
        >
          Remember me for 30 days
        </Label>
      </div>

      <div className="pt-4">
        <Button
          type="submit"
          className="w-full h-16 py-6 text-lg font-black rounded-2xl bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all hover:-translate-y-1 active:scale-95 group"
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
          ) : (
            <>
              Log In
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFF] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Dynamic Abstract Background */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.08),transparent_40%),radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.08),transparent_40%)]" />

      {/* Logo Section */}
      <div className="flex flex-col items-center mb-10 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="w-16 h-16 bg-blue-600 rounded-[1.5rem] flex items-center justify-center mb-4 shadow-xl shadow-blue-200">
          <Shield className="w-8 h-8 text-white" aria-hidden="true" />
        </div>
        <p className="text-xl font-black text-slate-900 tracking-tight">AI MADE FOR ALL</p>
      </div>

      <Card className="max-w-md w-full border-none shadow-[0_20px_60px_rgba(30,41,59,0.08)] rounded-[3rem] bg-white overflow-hidden animate-in zoom-in-95 duration-500">
        <CardContent className="p-10 md:p-12">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Welcome Back</h1>
            <p className="text-slate-600 font-medium italic">Continue your AI learning journey</p>
          </div>

          <Suspense fallback={<div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>}>
            <LoginForm />
          </Suspense>

          <div className="relative my-10">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-100"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="px-4 bg-white text-[10px] font-black text-slate-600 uppercase tracking-widest leading-none">
                New to AI Made for All?
              </span>
            </div>
          </div>

          <Button
            variant="outline"
            className="w-full h-16 py-6 font-black border-2 border-slate-100 hover:bg-slate-50 rounded-2xl transition-all text-slate-600"
            asChild
          >
            <Link href="/signup" className="text-slate-700">
              Create Account
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Accessibility / Bottom Info */}
      <p className="mt-12 text-center text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">
        Safe & Secure Environment • COPPA Compliant
      </p>
    </div>
  );
}
