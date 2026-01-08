import { useEffect, useState } from 'react';

/**
 * Tracks scroll progress on the window/document
 * Triggers onComplete when user scrolls to the bottom (threshold %)
 */
export function useScrollTracking({
    enabled = true,
    threshold = 90, // %
    onComplete
}: {
    enabled?: boolean;
    threshold?: number;
    onComplete?: () => void;
}) {
    const [progress, setProgress] = useState(0);
    const [completed, setCompleted] = useState(false);

    useEffect(() => {
        if (!enabled || completed) return;

        const handleScroll = () => {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const scrollHeight = document.documentElement.scrollHeight;
            const clientHeight = document.documentElement.clientHeight;

            const totalScrollable = scrollHeight - clientHeight;

            // If content is shorter than screen, it's 100% viewed
            if (totalScrollable <= 0) {
                setProgress(100);
                if (!completed) {
                    setCompleted(true);
                    onComplete?.();
                }
                return;
            }

            const currentProgress = (scrollTop / totalScrollable) * 100;
            setProgress(currentProgress);

            if (currentProgress >= threshold && !completed) {
                setCompleted(true);
                onComplete?.();
            }
        };

        // Initial check
        handleScroll();

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [enabled, threshold, completed, onComplete]);

    return { progress, completed };
}
