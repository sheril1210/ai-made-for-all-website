'use client';

import { Loader2, CheckCircle2, AlertCircle, WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

interface AutosaveIndicatorProps {
    isSaving: boolean;
    lastSaved: Date | null;
    error?: string | null;
    className?: string;
}

export function AutosaveIndicator({
    isSaving,
    lastSaved,
    error,
    className
}: AutosaveIndicatorProps) {
    const isOnline = useOnlineStatus();

    return (
        <div 
            className={cn("flex items-center gap-2 text-xs font-medium transition-all duration-300", className)}
            aria-live="polite"
            role="status"
        >
            {/* Offine State */}
            {!isOnline && (
                <span className="flex items-center gap-1.5 text-amber-600 bg-amber-50 px-2 py-1 rounded-full border border-amber-100">
                    <WifiOff className="w-3 h-3" />
                    Offline
                </span>
            )}

            {/* Saving State */}
            {isSaving && (
                <span className="flex items-center gap-1.5 text-blue-600 bg-blue-50 px-2 py-1 rounded-full border border-blue-100">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Saving...
                </span>
            )}

            {/* Saved State */}
            {!isSaving && !error && lastSaved && (
                <span className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100 animate-in fade-in zoom-in duration-300">
                    <CheckCircle2 className="w-3 h-3" />
                    Saved
                </span>
            )}

            {/* Error State */}
            {error && (
                <span className="flex items-center gap-1.5 text-red-600 bg-red-50 px-2 py-1 rounded-full border border-red-100" title={error}>
                    <AlertCircle className="w-3 h-3" />
                    {error === 'Offline' ? 'Connection lost' : 'Failed to save'}
                </span>
            )}
        </div>
    );
}
