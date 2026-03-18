'use client';

/**
 * Story 2.7: Password Reset Flow (Stage 1 & 2)
 * High-end redesign for requesting password resets.
 */

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';
import { getDeploymentUrl } from '@/lib/env';
import { requestPasswordReset } from '@/actions/auth-actions';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Shield, Mail, ArrowRight, Loader2, CheckCircle, Info, ChevronLeft } from 'lucide-react';

const resetRequestSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [stage, setStage] = useState<'request' | 'confirmation'>('request');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const validated = resetRequestSchema.parse({ email });
      const normalizedEmail = validated.email.toLowerCase().trim();

      const { success } = await requestPasswordReset(normalizedEmail);

      if (!success) {
        console.error('Reset failed');
      }

      setStage('confirmation');
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        setError(err.errors[0].message);
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFF] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.06),transparent_40%),radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.06),transparent_40%)]" />

      {/* Logo Section */}
      <div className="flex flex-col items-center mb-10 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="w-16 h-16 bg-blue-600 rounded-[1.5rem] flex items-center justify-center mb-4 shadow-xl shadow-blue-200">
          <Shield className="w-8 h-8 text-white" aria-hidden="true" />
        </div>
        <p className="text-xl font-black text-slate-900 tracking-tight uppercase tracking-[0.2em]">AI MADE FOR ALL</p>
      </div>

      <Card className="max-w-md w-full border-none shadow-[0_20px_60px_rgba(30,41,59,0.06)] rounded-[3rem] bg-white overflow-hidden">
        <CardContent className="p-10 md:p-12">
          {stage === 'request' ? (
            <div className="animate-in fade-in duration-500">
              <div className="text-center mb-10">
                <h1 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Reset Password</h1>
                <p className="text-slate-600 font-medium italic">Forgot your password? No worries!</p>
              </div>

              <p className="text-sm text-slate-600 mb-8 text-center leading-relaxed">
                Enter your email address and we&apos;ll send you a link to reset your password.
              </p>

              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div 
                    className="flex items-start gap-3 p-4 bg-rose-50 border border-rose-100 rounded-2xl animate-shake"
                    role="alert"
                    aria-live="polite"
                  >
                    <Info className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-sm font-bold text-rose-700 leading-snug">{error}</p>
                  </div>
                )}

                <div className="space-y-3">
                  <Label htmlFor="email" className="text-slate-700 font-bold ml-1 uppercase text-[10px] tracking-widest">
                    Email Address *
                  </Label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-600 transition-colors" aria-hidden="true" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="your.email@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-14 pl-12 bg-slate-50/50 border-slate-200 focus:bg-white rounded-2xl transition-all font-medium"
                      required
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-16 py-6 text-lg font-black rounded-2xl bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all hover:-translate-y-1 active:scale-95 group"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
                  ) : (
                    <>
                      Send Reset Link
                      <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                    </>
                  )}
                </Button>
              </form>

              <div className="mt-10 pt-8 border-t border-slate-100 text-center">
                <Link href="/login" className="inline-flex items-center text-xs font-black text-slate-600 hover:text-blue-600 uppercase tracking-widest transition-colors">
                  <ChevronLeft className="w-4 h-4 mr-1" aria-hidden="true" />
                  Remember it? Sign in
                </Link>
              </div>
            </div>
          ) : (
            <div className="animate-in zoom-in-95 duration-500 text-center">
              <div className="w-20 h-20 bg-emerald-50 rounded-[2rem] flex items-center justify-center mb-8 mx-auto shadow-sm">
                <CheckCircle className="w-10 h-10 text-emerald-500" aria-hidden="true" />
              </div>

              <h1 className="text-3xl font-black text-slate-900 mb-4 tracking-tight text-center px-4 leading-tight">Check Your Email</h1>

              <p className="text-slate-600 font-medium leading-relaxed mb-10">
                If an account exists with that email, you&apos;ll receive a password reset link shortly.
              </p>

              <div className="bg-slate-50 rounded-3xl p-6 mb-10 text-left space-y-4">
                <h3 className="font-black text-slate-900 text-[10px] uppercase tracking-widest mb-1">Didn&apos;t receive it?</h3>
                <ul className="space-y-3">
                  {[
                    "Check your spam folder",
                    "Try again in a few minutes",
                    "Contact support if issues persist"
                  ].map((tip, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm text-slate-600 font-bold">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-400" aria-hidden="true" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>

              <Link href="/login" className="w-full">
                <Button
                  variant="outline"
                  className="w-full h-16 py-6 font-black border-2 border-slate-100 hover:bg-slate-50 rounded-2xl transition-all text-slate-600"
                >
                  Back to Log In
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      <p className="mt-12 text-center text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">
        AI Made For All • Secure Access Only
      </p>
    </div>
  );
}
