'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Shield, ArrowRight, Loader2, Info, X } from 'lucide-react';

export default function AgeVerificationPage() {
  const router = useRouter();
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        router.push('/login');
        return;
      }
      setUserId(data.user.id);
    };
    init();
  }, [router]);

  const calculateAge = (birthDate: Date) => {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const calculateAgeGroup = (age: number) => {
    if (age <= 13) return '10-13';
    if (age <= 17) return '14-17';
    return '18-22';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (!userId) throw new Error('No user found. Please log in again.');

      // Basic presence validation
      if (!day || !month || !year) {
        setError('Please enter your full date of birth.');
        setIsLoading(false);
        return;
      }

      // Numeric check
      const d = parseInt(day);
      const m = parseInt(month);
      const y = parseInt(year);

      if (isNaN(d) || isNaN(m) || isNaN(y)) {
        setError('Please use numbers only for your date of birth.');
        setIsLoading(false);
        return;
      }

      // Date validation
      const birthDate = new Date(y, m - 1, d);
      if (
        birthDate.getFullYear() !== y ||
        birthDate.getMonth() !== m - 1 ||
        birthDate.getDate() !== d
      ) {
        setError('Please enter a valid calendar date.');
        setIsLoading(false);
        return;
      }

      const today = new Date();
      if (birthDate > today) {
        setError('Your date of birth cannot be in the future.');
        setIsLoading(false);
        return;
      }

      const age = calculateAge(birthDate);

      // Story 2.3 Age Range Validation (Updated to 5-22 for "AI MADE FOR ALL")
      if (age < 5) {
        setError('This platform is designed for students age 5 to 22.');
        setIsLoading(false);
        return;
      }
      if (age > 22) {
        setError('This platform is designed for students up to 22 years old.');
        setIsLoading(false);
        return;
      }

      const ageGroup = calculateAgeGroup(age);
      const mm = month.padStart(2, '0');
      const dd = day.padStart(2, '0');
      const dateString = `${year}-${mm}-${dd}`;

      // Save student record
      const { error: studentError } = await supabase.from('students').upsert({
        id: userId,
        date_of_birth: dateString,
        age_group: ageGroup,
        updated_at: new Date().toISOString(),
      });

      if (studentError) throw studentError;

      let status = 'active';
      let redirectPath = '/dashboard';

      // COPPA Compliance: Under 13 requires parental consent
      if (age < 13) {
        status = 'pending_parental_consent';
        redirectPath = '/onboarding/parental-consent';
      }

      // Update user profile status
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          account_status: status,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (profileError) throw profileError;

      router.push(redirectPath);
    } catch (err: any) {
      console.error('Age verification error:', err);
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFF] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Artistic Background Overlay */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.05),transparent_40%),radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.05),transparent_40%)]" />

      <Card className="max-w-md w-full border-none shadow-[0_20px_50px_rgba(30,41,59,0.1)] rounded-[3rem] bg-white relative overflow-hidden animate-in zoom-in-95 duration-500">
        {/* Close Button "X" */}
        <button
          onClick={handleCancel}
          className="absolute top-8 right-8 p-3 rounded-full hover:bg-slate-50 transition-colors text-slate-400"
          aria-label="Close"
        >
          <X className="w-6 h-6" />
        </button>

        <CardContent className="p-10 md:p-12">
          <div className="flex flex-col items-center text-center mb-10">
            <div className="w-20 h-20 bg-blue-50 rounded-[2rem] flex items-center justify-center mb-6 shadow-sm">
              <Shield className="w-10 h-10 text-blue-600" />
            </div>
            <h1 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">
              Welcome! Let's verify your age
            </h1>
            <p className="text-slate-500 font-medium leading-relaxed max-w-sm mx-auto">
              Help us keep you safe and provide a tailored learning experience.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="space-y-4">
              <Label className="text-slate-800 font-black text-sm uppercase tracking-widest ml-1">
                Date of Birth *
              </Label>
              <div className="grid grid-cols-3 gap-3 md:gap-4">
                <div className="space-y-2">
                  <Input
                    id="month"
                    type="text"
                    inputMode="numeric"
                    placeholder="MM"
                    maxLength={2}
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="h-16 text-center text-xl font-black bg-slate-50 border-slate-200 rounded-3xl focus:ring-4 focus:ring-blue-100 focus:bg-white transition-all caret-blue-600"
                  />
                  <span className="block text-center text-[10px] font-black text-slate-400 uppercase tracking-tighter">Month</span>
                </div>
                <div className="space-y-2">
                  <Input
                    id="day"
                    type="text"
                    inputMode="numeric"
                    placeholder="DD"
                    maxLength={2}
                    value={day}
                    onChange={(e) => setDay(e.target.value)}
                    className="h-16 text-center text-xl font-black bg-slate-50 border-slate-200 rounded-3xl focus:ring-4 focus:ring-blue-100 focus:bg-white transition-all caret-blue-600"
                  />
                  <span className="block text-center text-[10px] font-black text-slate-400 uppercase tracking-tighter">Day</span>
                </div>
                <div className="space-y-2">
                  <Input
                    id="year"
                    type="text"
                    inputMode="numeric"
                    placeholder="YYYY"
                    maxLength={4}
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="h-16 text-center text-xl font-black bg-slate-50 border-slate-200 rounded-3xl focus:ring-4 focus:ring-blue-100 focus:bg-white transition-all caret-blue-600"
                  />
                  <span className="block text-center text-[10px] font-black text-slate-400 uppercase tracking-tighter">Year</span>
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-4 p-5 bg-rose-50 border border-rose-100 rounded-[2rem] animate-shake">
                <div className="p-1.5 bg-rose-100 rounded-lg text-rose-600">
                  <Info className="w-5 h-5 flex-shrink-0" />
                </div>
                <p className="text-sm font-bold text-rose-700 leading-snug">{error}</p>
              </div>
            )}

            <div className="p-6 bg-blue-50/50 border border-blue-100 rounded-[2.5rem] flex gap-4 items-start relative overflow-hidden group hover:bg-blue-50 transition-colors">
              <div className="p-2 bg-blue-100 rounded-xl text-blue-600 shrink-0">
                <Info className="w-5 h-5" />
              </div>
              <p className="text-xs text-blue-800 font-bold leading-relaxed">
                We use this to show you age-appropriate content and ensure COPPA compliance.
              </p>
            </div>

            <div className="space-y-4">
              <Button
                type="submit"
                className="w-full h-18 py-7 text-lg font-black rounded-3xl bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all hover:-translate-y-1 active:scale-95 group"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <>
                    Continue Registration
                    <ArrowRight className="ml-2 w-6 h-6 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </Button>

              <button
                type="button"
                onClick={handleCancel}
                className="w-full text-center py-2 text-sm font-black text-slate-400 hover:text-slate-700 transition-colors uppercase tracking-widest"
              >
                Cancel
              </button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Bottom Branding */}
      <div className="absolute bottom-12 flex flex-col items-center gap-4 text-slate-400 opacity-60">
        <span className="text-[10px] font-black tracking-[0.3em] uppercase">Private & Secure Environment</span>
      </div>
    </div>
  );
}
