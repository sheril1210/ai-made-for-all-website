'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Shield, RefreshCcw, Home } from 'lucide-react';
import Link from 'next/link';

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Log the error to an error reporting service
        console.error('Global Error Boundary caught:', error);
    }, [error]);

    return (
        <div className="min-h-screen bg-[#F8FAFF] flex flex-col items-center justify-center p-6 text-center">
            <div className="w-20 h-20 bg-rose-100 rounded-[2rem] flex items-center justify-center mb-8 shadow-xl shadow-rose-50">
                <Shield className="w-10 h-10 text-rose-600" />
            </div>

            <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">Something Went Wrong</h1>
            <p className="text-slate-500 font-medium max-w-md mx-auto mb-10 leading-relaxed">
                We encountered an unexpected error. This might be a temporary issue or a configuration problem.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm">
                <Button
                    onClick={() => reset()}
                    className="h-14 px-8 rounded-2xl bg-blue-600 hover:bg-blue-700 font-black text-lg flex-1 shadow-lg shadow-blue-200 transition-all hover:-translate-y-1"
                >
                    <RefreshCcw className="mr-2 w-5 h-5" />
                    Try Again
                </Button>
                <Button
                    variant="outline"
                    asChild
                    className="h-14 px-8 rounded-2xl border-2 border-slate-200 hover:bg-slate-50 font-black text-lg flex-1 transition-all hover:-translate-y-1"
                >
                    <Link href="/">
                        <Home className="mr-2 w-5 h-5" />
                        Go Home
                    </Link>
                </Button>
            </div>

            <div className="mt-12 p-4 bg-slate-100/50 rounded-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Error Details</p>
                <code className="text-xs text-slate-600 font-mono break-all block">
                    {error.message || 'Unknown error'}
                    {error.digest && <div className="mt-1 opacity-60">Digest: {error.digest}</div>}
                </code>
            </div>
        </div>
    );
}
