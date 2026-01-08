// Milestone Celebration Component (Epic 4, Story 4.10)
'use client';

import { useEffect, useState } from 'react';
import canvasConfetti from 'canvas-confetti';


interface MilestoneCelebrationProps {
    progress: number; // 0-100
    lastProgress: number; // to detect change
}

export function MilestoneCelebration({ progress, lastProgress }: MilestoneCelebrationProps) {
    const [celebrated, setCelebrated] = useState(false);

    useEffect(() => {
        // Milestones: 25, 50, 75, 100
        const milestones = [25, 50, 75, 100];

        // Check if we crossed a milestone
        const crossedMilestone = milestones.find(m => lastProgress < m && progress >= m);

        if (crossedMilestone && !celebrated) {
            // Check prefers-reduced-motion
            const matchMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
            if (matchMedia.matches) return;

            triggerCelebration(crossedMilestone);
            setCelebrated(true); // Prevent multi-fire in same session for same milestone if props bounce?
            // Actually we want to allow it if they progress *through* it.
            // Resetting celebrated if progress drops? Unlikely.
        }
    }, [progress, lastProgress]);

    const triggerCelebration = (milestone: number) => {
        const duration = 3000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

        const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

        const interval: any = setInterval(function () {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);
            canvasConfetti({
                ...defaults,
                particleCount,
                origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
                colors: ['#6366f1', '#10b981', '#f59e0b'] // Brand colors
            });
            canvasConfetti({
                ...defaults,
                particleCount,
                origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
                colors: ['#6366f1', '#10b981', '#f59e0b']
            });
        }, 250);

        // Show toast or overlay message? 
        // For now just visual confetti as requested "Animated celebration"
    };

    return null; // Visual only
}
