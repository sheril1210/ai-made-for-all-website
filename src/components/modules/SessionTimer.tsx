// Session Timer Component (Epic 4, Story 4.10)
'use client';

import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

export function SessionTimer() {
    const [seconds, setSeconds] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setSeconds(s => s + 1);
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    const minutes = Math.floor(seconds / 60);

    // Only show if at least 1 minute has passed to avoid distraction
    if (minutes < 1) return null;

    return (
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 animate-in fade-in slide-in-from-bottom-2 duration-700">
            <Clock size={14} className="text-indigo-600" />
            <span className="text-xs font-bold text-indigo-700">
                You've been learning for {minutes} min{minutes !== 1 ? 's' : ''}
            </span>
        </div>
    );
}
