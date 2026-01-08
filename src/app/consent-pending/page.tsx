'use client';

import { Shield, Clock, Mail, LogOut } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function ConsentPendingPage() {
    const router = useRouter();

    async function handleLogout() {
        await supabase.auth.signOut();
        router.push('/login');
    }

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <Card className="max-w-md w-full border-none shadow-xl rounded-2xl overflow-hidden bg-white">
                <CardHeader className="bg-amber-500 text-white p-8 text-center">
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Clock className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-2xl font-bold text-white mb-2">
                        Consent Pending
                    </CardTitle>
                    <CardDescription className="text-amber-50">
                        We're waiting for your parent's approval
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-6 text-center">
                    <p className="text-slate-600 font-medium">
                        Your account has been created, but because you're under 13, you can't access the dashboard until a parent or guardian approves your request.
                    </p>

                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-start gap-3 text-left">
                        <Mail className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                        <div className="text-sm">
                            <span className="font-bold text-slate-900 block mb-1">Check your parent's email</span>
                            <span className="text-slate-500 font-medium">We've sent them a secure link to approve your account. Once they sign, you'll be able to log in.</span>
                        </div>
                    </div>

                    <div className="space-y-3 pt-4">
                        <Button variant="outline" className="w-full py-6 rounded-xl font-bold border-2" asChild>
                            <a href="/profile">View My Profile</a>
                        </Button>
                        <Button
                            variant="ghost"
                            onClick={handleLogout}
                            className="w-full py-6 rounded-xl font-bold text-slate-500 hover:text-slate-900 gap-2"
                        >
                            <LogOut className="w-4 h-4" />
                            Log Out
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
