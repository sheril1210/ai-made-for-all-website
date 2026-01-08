'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

export function useUploadProgress() {
    const [progress, setProgress] = useState(0);
    const [speed, setSpeed] = useState('0 KB/s');
    const [eta, setEta] = useState('0s');

    const startTime = useRef<number | null>(null);
    const totalSize = useRef<number>(0);
    const lastUploaded = useRef<number>(0);
    const lastTime = useRef<number>(0);

    const startTracking = useCallback((total: number) => {
        setProgress(0);
        setSpeed('0 KB/s');
        setEta('calculating...');
        startTime.current = Date.now();
        totalSize.current = total;
        lastUploaded.current = 0;
        lastTime.current = Date.now();
    }, []);

    const updateProgress = useCallback((uploaded: number) => {
        if (!startTime.current || totalSize.current === 0) return;

        const now = Date.now();
        const percent = Math.min(Math.round((uploaded / totalSize.current) * 100), 100);
        setProgress(percent);

        // Calculate speed (bytes per second) since last update
        const timeDiff = (now - lastTime.current) / 1000;
        if (timeDiff > 0.5) { // Update speed every 0.5s to avoid jitter
            const uploadedDiff = uploaded - lastUploaded.current;
            const currentSpeed = uploadedDiff / timeDiff;

            // Format speed
            if (currentSpeed > 1024 * 1024) {
                setSpeed(`${(currentSpeed / (1024 * 1024)).toFixed(1)} MB/s`);
            } else {
                setSpeed(`${(currentSpeed / 1024).toFixed(1)} KB/s`);
            }

            // Calculate ETA
            const remainingBytes = totalSize.current - uploaded;
            const remainingSeconds = currentSpeed > 0 ? remainingBytes / currentSpeed : 0;

            if (remainingSeconds > 60) {
                setEta(`${Math.floor(remainingSeconds / 60)}m ${Math.floor(remainingSeconds % 60)}s`);
            } else {
                setEta(`${Math.floor(remainingSeconds)}s`);
            }

            lastUploaded.current = uploaded;
            lastTime.current = now;
        }
    }, []);

    const stopTracking = useCallback(() => {
        startTime.current = null;
        totalSize.current = 0;
    }, []);

    return {
        progress,
        speed,
        eta,
        startTracking,
        updateProgress,
        stopTracking
    };
}
