'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Log the error to an error reporting service
        console.error('Parental Consent Page Error:', error);
    }, [error]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertCircle className="w-10 h-10 text-red-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong!</h2>
                <p className="text-gray-600 mb-6">
                    {error.message || "We encountered an error while loading the parental consent page."}
                </p>
                <div className="flex flex-col gap-3">
                    <Button onClick={() => reset()} className="w-full">
                        Try again
                    </Button>
                    <Button variant="outline" onClick={() => window.location.href = '/login'} className="w-full">
                        Back to Login
                    </Button>
                </div>
            </div>
        </div>
    );
}
