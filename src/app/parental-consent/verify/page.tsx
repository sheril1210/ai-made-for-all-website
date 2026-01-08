'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Shield, CheckCircle, XCircle, AlertTriangle, Lock, Eye, Users, FileText, ChevronRight, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

function ParentalConsentVerifyContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [consentData, setConsentData] = useState<any>(null);
  const [parentName, setParentName] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);

  useEffect(() => {
    if (token) {
      loadConsentDetails();
    } else {
      setError('Invalid consent link');
      setLoading(false);
    }
  }, [token]);

  async function loadConsentDetails() {
    try {
      const response = await fetch(`/api/parental-consent/verify?token=${token}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load consent details');
      }

      setConsentData(data);
      setLoading(false);
    } catch (err: any) {
      console.error('Error loading consent details:', err);
      setError(err.message || 'Failed to load consent details');
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/parental-consent/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          parentName,
          consent: consentChecked,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to grant consent');
      }

      setSuccess(true);
    } catch (err: any) {
      console.error('Error granting consent:', err);
      setError(err.message || 'Failed to grant consent');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFF]">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-3xl animate-bounce flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8 text-white" />
          </div>
          <p className="text-slate-600 font-bold text-xl">Securing connection...</p>
        </div>
      </div>
    );
  }

  if (error && !consentData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFF] px-4">
        <Card className="max-w-md w-full border-none shadow-2xl rounded-[2.5rem] bg-white overflow-hidden">
          <CardContent className="p-12 text-center">
            <div className="w-20 h-20 bg-rose-100 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
              <XCircle className="w-10 h-10 text-rose-500" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 mb-4">Link Error</h1>
            <p className="text-slate-500 font-medium mb-8 leading-relaxed">{error}</p>
            <Button variant="outline" className="w-full py-6 rounded-2xl border-2" onClick={() => window.location.href = '/'}>
              Return Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (consentData?.alreadyGranted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFF] px-4">
        <Card className="max-w-md w-full border-none shadow-2xl rounded-[2.5rem] bg-white overflow-hidden text-center">
          <CardContent className="p-12">
            <div className="w-20 h-20 bg-emerald-100 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
              <CheckCircle className="w-10 h-10 text-emerald-500" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 mb-4">Already Active!</h1>
            <p className="text-slate-500 font-medium mb-4">
              Consent has already been provided for {consentData.studentName || 'this student'}.
            </p>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest bg-slate-50 py-3 rounded-xl border border-slate-100 italic">
              Record stored securely
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFF] px-4">
        <Card className="max-w-md w-full border-none shadow-2xl rounded-[2.5rem] bg-white overflow-hidden text-center">
          <CardContent className="p-12">
            <div className="w-24 h-24 bg-gradient-to-tr from-emerald-400 to-green-500 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-xl shadow-emerald-200 rotate-3">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">Access Granted!</h1>
            <p className="text-slate-600 font-medium mb-8">
              Thank you for trusting us with <strong>{consentData?.studentName}</strong>'s AI education. Their account is now active.
            </p>
            <div className="bg-emerald-50/50 border border-emerald-100 rounded-3xl p-6 mb-6">
              <p className="text-emerald-800 text-sm font-bold flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4" />
                Notification sent to student!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="/"
                className="flex-1 py-4 px-6 bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold rounded-2xl transition-all text-center"
              >
                Go to Home
              </a>
              <a
                href="/login"
                className="flex-1 py-4 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all text-center shadow-lg shadow-blue-200"
              >
                Student Login
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFF] py-16 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-12 text-center">
          <div className="inline-flex items-center gap-3 bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100 mb-8">
            <Shield className="w-6 h-6 text-blue-600" />
            <span className="font-black text-xl text-slate-900">AI MADE FOR ALL</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">Parental Consent Request</h1>
          <p className="text-lg text-slate-500 font-medium max-w-xl mx-auto">
            Your child <strong>{consentData?.studentName}</strong> wants to join <strong>AI Made For All</strong> to learn about AI.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          {/* Info Card 1 */}
          <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50 border border-white">
            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mb-6">
              <Eye className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-4">What We Collect</h3>
            <ul className="space-y-4">
              {[
                "Name and email",
                "Age group (no exact birthdate)",
                "Learning progress",
                "Course enrollment"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-slate-600 font-semibold text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Info Card 2 */}
          <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50 border border-white">
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6">
              <Users className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-4">How We Protect Your Child</h3>
            <ul className="space-y-4">
              {[
                "COPPA compliant",
                "No third-party marketing",
                "Minimal data collection",
                "You can review/delete anytime"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-slate-600 font-semibold text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Card className="border-none shadow-[0_30px_60px_rgba(0,0,0,0.06)] bg-white rounded-[2.5rem] overflow-hidden">
          <CardContent className="p-10 lg:p-14">
            <form onSubmit={handleSubmit} className="space-y-10">
              <div className="space-y-4">
                <Label htmlFor="parentName" className="text-slate-800 font-bold text-base ml-1">
                  Parent's Full Name *
                </Label>
                <Input
                  id="parentName"
                  type="text"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  disabled={submitting}
                  className="py-8 px-6 bg-slate-50/50 border-slate-200 rounded-2xl text-lg font-semibold focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all"
                />
              </div>

              <div className="flex items-start gap-4 p-6 bg-slate-50/50 rounded-3xl border border-slate-100">
                <Checkbox
                  id="consent"
                  checked={consentChecked}
                  onCheckedChange={(checked) => setConsentChecked(checked === true)}
                  disabled={submitting}
                  className="w-6 h-6 rounded-lg mt-1 border-2 border-slate-300 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                />
                <Label
                  htmlFor="consent"
                  className="text-sm font-semibold text-slate-600 cursor-pointer leading-relaxed"
                >
                  I consent to my child's account creation and data collection as described.
                  I understand that I can review or delete this data at any time.
                </Label>
              </div>

              {error && (
                <div className="bg-rose-50 border border-rose-100 rounded-2xl p-5 flex items-center gap-4">
                  <AlertTriangle className="w-6 h-6 text-rose-500 shrink-0" />
                  <p className="text-rose-700 text-sm font-bold">{error}</p>
                </div>
              )}

              <Button
                type="submit"
                className="w-full py-8 text-xl font-bold rounded-2xl bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-3"
                disabled={submitting || !parentName || !consentChecked}
              >
                {submitting ? 'Processing...' : 'Grant Consent'}
                <ChevronRight className="w-6 h-6" />
              </Button>
            </form>

            <div className="mt-12 pt-10 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-center gap-6">
              <a href="/privacy" className="text-sm font-bold text-slate-400 hover:text-blue-600 transition-colors">
                View full privacy policy
              </a>
              <div className="w-px h-4 bg-slate-200" />
              <a href="/contact" className="text-sm font-bold text-slate-400 hover:text-blue-600 transition-colors">
                Contact us
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function ParentalConsentVerifyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFF]">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <ParentalConsentVerifyContent />
    </Suspense>
  );
}
