'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import Link from 'next/link';
import { Shield, Info, Loader2, CheckCircle, XCircle, Mail, ArrowRight, Home, LogIn, UserPlus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

/**
 * Story 2.4: Parental Consent Request Form
 * Modern, simple, and clean UI design for parental consent.
 */
export default function ParentalConsentPage() {
    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [parentEmail, setParentEmail] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [studentName, setStudentName] = useState('');

    useEffect(() => {
        checkUserStatus();
    }, []);

    async function checkUserStatus() {
        try {
            const { data: { session } } = await supabase.auth.getSession();

            if (!session) {
                router.push('/login');
                return;
            }

            // Get user profile
            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('full_name, account_status')
                .eq('id', session.user.id)
                .single();

            if (profileError) {
                console.error('Error fetching profile:', profileError);
                setError('Failed to load profile');
                setLoading(false);
                return;
            }

            setStudentName(profile.full_name || 'Student');

            // If account is already active, they don't need to be here
            if (profile.account_status === 'active') {
                router.push('/dashboard/student');
                return;
            }

            setLoading(false);

        } catch (err) {
            console.error('Error checking user status:', err);
            setError('Failed to load page');
            setLoading(false);
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setSubmitting(true);

        try {
            const { data: { session } } = await supabase.auth.getSession();

            if (!session) {
                setError('Please log in again');
                setSubmitting(false);
                return;
            }

            const response = await fetch('/api/parental-consent/request', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'bypass-tunnel-reminder': 'true'
                },
                body: JSON.stringify({
                    studentId: session.user.id,
                    parentEmail: parentEmail,
                }),
            });

            // Check for localtunnel intercept
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('text/html')) {
                throw new Error('Connection restricted by secure tunnel. Please try again.');
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to send consent request');
            }

            setSuccess(true);
        } catch (err: any) {
            console.error('Error requesting consent:', err);
            setError(err.message || 'Failed to send consent request');
        } finally {
            setSubmitting(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-4 text-slate-500">
                    <Loader2 className="w-8 h-8 animate-spin" />
                    <p className="font-medium">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center p-4">
            {/* Top Navigation Bar */}
            <div className="w-full max-w-6xl flex items-center justify-between mb-8 py-4 px-2">
                <div className="flex items-center gap-2">
                    <Shield className="w-8 h-8 text-blue-600" />
                    <span className="font-black text-xl text-slate-900 tracking-tight">AI MADE FOR ALL</span>
                </div>
                <div className="flex items-center gap-6">
                    <Link href="/" className="text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors flex items-center gap-2">
                        <Home className="w-4 h-4" />
                        <span className="hidden sm:inline">Home</span>
                    </Link>
                    <Link href="/login" className="text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors flex items-center gap-2">
                        <LogIn className="w-4 h-4" />
                        <span className="hidden sm:inline">Login</span>
                    </Link>
                    <Link href="/signup" className="text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors flex items-center gap-2">
                        <UserPlus className="w-4 h-4" />
                        <span className="hidden sm:inline">Signup</span>
                    </Link>
                </div>
            </div>

            <div className="w-full max-w-lg flex-1 flex items-center justify-center">
                <Card className="border-none shadow-xl shadow-slate-200/50 rounded-2xl overflow-hidden bg-white">
                    <CardHeader className="bg-slate-900 text-white p-8 text-center">
                        <CardTitle className="text-2xl font-bold tracking-tight text-white mb-2">
                            Parental Consent Form
                        </CardTitle>
                        <CardDescription className="text-slate-400">
                            Safe learning starts with parental approval
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="p-8 space-y-8">
                        {/* COPPA Notice */}
                        <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-100 rounded-xl text-blue-800">
                            <Shield className="w-5 h-5 shrink-0" />
                            <span className="font-bold text-sm uppercase tracking-wide">COPPA Compliance Protocol</span>
                        </div>

                        {/* Personalized Greeting */}
                        <div className="space-y-3">
                            <h2 className="text-2xl font-bold text-slate-900">Hi {studentName}! 👋</h2>
                            <p className="text-slate-600 leading-relaxed font-medium">
                                Because you&apos;re under 13, we need your parent&apos;s permission to continue your professional AI journey.
                            </p>
                        </div>

                        <hr className="border-slate-100" />

                        {/* Simple Form */}
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-3">
                                <Label htmlFor="parentEmail" className="text-slate-700 font-bold ml-1">
                                    Parent&apos;s Email Address *
                                </Label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <Input
                                        id="parentEmail"
                                        type="email"
                                        value={parentEmail}
                                        onChange={(e) => setParentEmail(e.target.value)}
                                        placeholder="parent@example.com"
                                        required
                                        disabled={submitting || success}
                                        className="pl-11 py-6 bg-slate-50/50 border-slate-200 rounded-xl focus:bg-white transition-all text-base"
                                    />
                                </div>
                            </div>

                            {/* Info Callout */}
                            <div className="flex gap-4 p-4 bg-slate-50 rounded-xl text-sm leading-relaxed border border-slate-100">
                                <Info className="w-5 h-5 text-blue-500 shrink-0" />
                                <p className="text-slate-600 font-medium italic">
                                    We&apos;ll send your parent a secure consent form. They need to approve before your account can be activated.
                                </p>
                            </div>

                            {/* What Happens Next - Simplified */}
                            <div className="space-y-4">
                                <h3 className="font-bold text-slate-900 text-sm uppercase tracking-widest px-1">How it works:</h3>
                                <div className="grid grid-cols-1 gap-2">
                                    {[
                                        "1. Email sent to your parent",
                                        "2. They review and sign digitally",
                                        "3. You get notified via email",
                                        "4. Start learning immediately!"
                                    ].map((step, i) => (
                                        <div key={i} className="flex items-center gap-3 p-3 bg-white border border-slate-50 rounded-xl text-sm text-slate-600 font-semibold shadow-sm shadow-slate-100">
                                            <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                            {step}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Main Button */}
                            <div className="pt-2">
                                {!success ? (
                                    <Button
                                        type="submit"
                                        disabled={submitting || !parentEmail}
                                        className="w-full py-7 text-lg font-bold rounded-xl shadow-lg hover:shadow-primary/20 transition-all flex items-center justify-center gap-2 group"
                                    >
                                        {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                                        Send Consent Request
                                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                ) : (
                                    <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 p-6 rounded-xl text-center font-bold flex flex-col gap-2 items-center animate-in zoom-in-95">
                                        <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-1">
                                            <CheckCircle className="w-6 h-6 text-emerald-600" />
                                        </div>
                                        Request Sent Successfully!
                                        <p className="text-sm font-medium text-emerald-600/70">Check your parent&apos;s terminal/email.</p>
                                    </div>
                                )}
                            </div>
                        </form>

                        {/* Error Handling */}
                        {error && (
                            <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-sm font-bold flex items-center gap-3">
                                <XCircle className="w-5 h-5" />
                                Error: {error}
                            </div>
                        )}

                        <div className="pt-6 border-t border-slate-50 flex flex-col items-center gap-4">
                            {success && (
                                <button
                                    onClick={() => router.push('/login')}
                                    className="text-slate-500 hover:text-slate-900 text-sm font-bold transition-colors underline"
                                >
                                    Back to Login
                                </button>
                            )}
                            <button
                                onClick={async () => {
                                    await supabase.auth.signOut();
                                    router.push('/login');
                                }}
                                className="text-xs text-slate-400 font-bold hover:text-slate-600 uppercase tracking-widest transition-colors"
                            >
                                Differrent Account? Log out
                            </button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
