'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Shield, CheckCircle, XCircle, Loader2, User, Mail, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

function AcceptPageContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const linkId = searchParams.get('linkId');

    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [linkData, setLinkData] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        if (!linkId) {
            setError('Missing link request ID');
            setLoading(false);
            return;
        }

        async function fetchLinkDetails() {
            try {
                const response = await fetch(`/api/parent-child-link/accept?linkId=${linkId}`);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || 'Failed to load link request');
                }

                setLinkData(data);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        fetchLinkDetails();
    }, [linkId]);

    const handleAction = async (accept: boolean) => {
        setProcessing(true);
        setError(null);

        try {
            const response = await fetch('/api/parent-child-link/accept', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ linkId, accept }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to process request');
            }

            setSuccess(data.message);
            if (accept) {
                setTimeout(() => router.push('/dashboard'), 3000);
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setProcessing(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                <p className="text-slate-500 font-bold">Verifying link request...</p>
            </div>
        );
    }

    if (error && !linkData) {
        return (
            <div className="text-center p-8">
                <div className="w-20 h-20 bg-rose-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                    <XCircle className="w-10 h-10 text-rose-500" />
                </div>
                <h1 className="text-2xl font-black text-slate-900 mb-2">Oops! Link ID Missing</h1>
                <p className="text-slate-500 font-medium mb-8">
                    You seem to be visiting this page without a valid Link ID. Please make sure to use the **full invitation link** provided in the email or the parent dashboard.
                </p>
                <Button onClick={() => router.push('/')} variant="outline" className="rounded-2xl px-8 py-6 font-bold">
                    Go Home
                </Button>
            </div>
        );
    }

    if (success) {
        return (
            <div className="text-center p-8 animate-in fade-in zoom-in duration-300">
                <div className="w-20 h-20 bg-emerald-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-10 h-10 text-emerald-500" />
                </div>
                <h1 className="text-3xl font-black text-slate-900 mb-4">Done!</h1>
                <p className="text-slate-600 font-medium text-lg mb-8">{success}</p>
                <p className="text-slate-400 text-sm">Redirecting to your dashboard...</p>
            </div>
        );
    }

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="border-none shadow-2xl rounded-[2.5rem] bg-white overflow-hidden">
                <CardHeader className="p-10 pb-0 text-center">
                    <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <Shield className="w-8 h-8 text-blue-600" />
                    </div>
                    <CardTitle className="text-3xl font-black text-slate-900 tracking-tight">
                        Account Link Request
                    </CardTitle>
                    <p className="text-slate-500 font-medium mt-2">
                        Someone wants to link to your student account
                    </p>
                </CardHeader>
                <CardContent className="p-10">
                    <div className="bg-slate-50 rounded-3xl p-8 mb-8">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center text-blue-600 font-black text-xl">
                                {linkData?.parentName?.charAt(0)}
                            </div>
                            <div>
                                <p className="text-xs font-black text-blue-600 uppercase tracking-widest mb-1">From</p>
                                <h3 className="text-xl font-bold text-slate-900">{linkData?.parentName}</h3>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {linkData?.parentEmail && (
                                <div className="flex items-center gap-3 text-slate-600 font-bold text-sm">
                                    <Mail className="w-4 h-4 text-slate-400" />
                                    {linkData?.parentEmail}
                                </div>
                            )}
                            <div className="flex items-center gap-3 text-slate-600 font-bold text-sm">
                                <User className="w-4 h-4 text-slate-400" />
                                Role: {linkData?.relationship === 'parent' ? 'Parent' : linkData?.relationship}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-start gap-4 p-6 bg-blue-50/50 rounded-3xl mb-10 border border-blue-100">
                        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                        <div>
                            <p className="text-sm text-blue-900 font-bold mb-1">What can they see?</p>
                            <p className="text-sm text-blue-800 font-medium leading-relaxed">
                                Once linked, they can view your learning progress, completed modules, and certificates. They cannot change your password or personal details.
                            </p>
                        </div>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 text-sm font-bold">
                            <XCircle className="w-5 h-5" />
                            {error}
                        </div>
                    )}

                    {!linkData?.isAuthorized && (
                        <div className="mb-10 p-6 bg-amber-50 border border-amber-100 rounded-[2rem] text-center">
                            <p className="text-amber-800 font-bold mb-4">
                                {linkData?.isParent
                                    ? "You are logged in as the parent who sent this request. Only the student can accept it."
                                    : linkData?.isLoggedIn
                                        ? "You are logged in with the wrong account."
                                        : "You need to be logged in as a student to accept this request."}
                            </p>
                            <Button
                                onClick={() => router.push(`/login?redirect=${encodeURIComponent(`/parent-child-link/accept?linkId=${linkId}`)}`)}
                                className="w-full py-6 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold"
                            >
                                {linkData?.isLoggedIn ? "Switch to Student Account" : "Login to Student Account"}
                            </Button>
                        </div>
                    )}

                    {linkData?.isAuthorized && (
                        <div className="flex flex-col sm:flex-row gap-4">
                            <Button
                                onClick={() => handleAction(true)}
                                disabled={processing}
                                className="flex-1 py-8 rounded-2xl bg-blue-600 hover:bg-blue-700 font-black text-lg shadow-xl shadow-blue-200 transition-all hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:hover:translate-y-0"
                            >
                                {processing ? 'Processing...' : 'Accept & Link'}
                            </Button>
                            <Button
                                onClick={() => handleAction(false)}
                                disabled={processing}
                                variant="outline"
                                className="flex-1 py-8 rounded-2xl font-black text-lg border-2 border-slate-200 hover:bg-slate-50 transition-all active:scale-95 disabled:opacity-50"
                            >
                                Decline
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

export default function AcceptLinkPage() {
    return (
        <div className="min-h-screen bg-[#F8FAFF] flex items-center justify-center p-6">
            <div className="max-w-xl w-full">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-3 bg-white px-5 py-2.5 rounded-2xl shadow-sm border border-slate-100 mb-4 transition-transform hover:scale-105">
                        <Shield className="w-5 h-5 text-blue-600" />
                        <span className="font-black text-sm text-slate-900 tracking-tighter uppercase">AI MADE FOR ALL</span>
                    </div>
                </div>

                <Suspense fallback={
                    <div className="flex flex-col items-center justify-center min-h-[400px]">
                        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                        <p className="text-slate-500 font-bold">Loading request details...</p>
                    </div>
                }>
                    <AcceptPageContent />
                </Suspense>
            </div>
        </div>
    );
}
