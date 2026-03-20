/**
 * Certificate Celebration Modal Component
 * Story 6.7: Certificate Notification & Celebration
 *
 * Displays a full-screen celebration when a student earns a certificate
 * Includes confetti animation, certificate preview, and sharing options
 */

'use client';

import { useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Share2, Eye, ArrowRight, XCircle } from 'lucide-react';
import { useAccessibility } from '@/contexts/AccessibilityContext';
import { cn } from '@/lib/utils';

interface CertificateCelebrationModalProps {
  certificateId: string;
  courseTitle: string;
  studentName: string;
  dreyfusStage: string;
  completionDate: string;
  certificateNumber: string;
  onClose: () => void;
  onContinueLearning: () => void;
  onViewCertificate: (certificateId: string) => void;
}

/**
 * Confetti particle for animation
 */
interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  size: number;
  color: string;
}

/**
 * Confetti Canvas Animation Component
 */
function ConfettiAnimation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);
  const animationIdRef = useRef<number>();
  const { settings } = useAccessibility();
  const isReducedMotion = settings?.reducedMotion ?? false;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    if (isReducedMotion) {
      // Simple static display for users who prefer reduced motion
      ctx.fillStyle = 'rgba(255, 215, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      return;
    }

    // Initialize confetti particles
    const colors = ['#FFD700', '#FF69B4', '#00CED1', '#32CD32', '#FF6347', '#4169E1', '#FFB6C1'];
    const particleCount = 150;

    for (let i = 0; i < particleCount; i++) {
      particlesRef.current.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 0.3, // Start from top
        vx: (Math.random() - 0.5) * 8,
        vy: Math.random() * 3 + 2,
        rotation: Math.random() * Math.PI * 2,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    const startTime = Date.now();
    const duration = 3000; // 3 seconds

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw and update particles
      particlesRef.current.forEach((particle) => {
        // Update position
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.15; // Gravity
        particle.rotation += 0.1;

        // Fade out at the end
        const opacity = Math.max(0, 1 - progress);

        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.translate(particle.x, particle.y);
        ctx.rotate(particle.rotation);
        ctx.fillStyle = particle.color;
        ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
        ctx.restore();
      });

      if (progress < 1) {
        animationIdRef.current = requestAnimationFrame(animate);
      }
    };

    animationIdRef.current = requestAnimationFrame(animate);

    // Handle window resize
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, [isReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className={cn(
        "fixed inset-0 pointer-events-none z-[9998]",
        isReducedMotion && "confetti-minimal"
      )}
      aria-hidden="true"
    />
  );
}

/**
 * Main Celebration Modal Component
 */
export function CertificateCelebrationModal({
  certificateId,
  courseTitle,
  studentName,
  dreyfusStage,
  completionDate,
  certificateNumber,
  onClose,
  onContinueLearning,
  onViewCertificate,
}: CertificateCelebrationModalProps) {
  const [isVisible, setIsVisible] = useState(true);
  const { settings } = useAccessibility();
  const isReducedMotion = settings?.reducedMotion ?? false;

  const handleClose = () => {
    setIsVisible(false);
    onClose();
  };

  const handleContinueLearning = () => {
    setIsVisible(false);
    onContinueLearning();
  };

  const shareOnLinkedIn = () => {
    const url = `${window.location.origin}/verify/${certificateNumber}`;
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      '_blank'
    );
  };

  const shareOnTwitter = () => {
    const url = `${window.location.origin}/verify/${certificateNumber}`;
    const text = `I just completed "${courseTitle}" and earned a certificate from AI Made For All! Check it out: ${url}`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
      '_blank'
    );
  };

  const shareOnFacebook = () => {
    const url = `${window.location.origin}/verify/${certificateNumber}`;
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      '_blank'
    );
  };

  if (!isVisible) return null;

  return (
    <>
      {/* Confetti Animation */}
      <ConfettiAnimation />

      {/* Modal Overlay */}
      <div className="fixed inset-0 bg-slate-900/95 z-[9999] overflow-y-auto backdrop-blur-md">
        <div className="flex min-h-full items-center justify-center p-4">
          <div
            className={`
              bg-white rounded-2xl shadow-2xl w-full max-w-2xl relative my-8
              ${isReducedMotion ? 'opacity-100' : 'animate-in fade-in zoom-in duration-500 delay-150 fill-mode-both'}
            `}
            role="dialog"
            aria-modal="true"
            aria-labelledby="celebration-heading"
          >
            {/* Close button in top right */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors z-10 p-2"
              aria-label="Close"
            >
              <XCircle className="w-8 h-8" />
            </button>
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-center text-white">
              <h1
                id="celebration-heading"
                className="text-4xl md:text-5xl font-bold mb-2"
              >
                🎉 Congratulations! 🎉
              </h1>
              <p className="text-xl opacity-90">
                You've earned your certificate for:
              </p>
            </div>

            {/* Content */}
            <div className="p-8 text-center">
              {/* Course Title */}
              <h2 className="text-3xl font-bold text-gray-900 mb-8">
                {courseTitle}
              </h2>

              {/* Certificate Preview */}
              <div className="relative group/cert px-4">
                <div className="absolute -inset-1 bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200 rounded-lg blur opacity-25 group-hover/cert:opacity-50 transition duration-1000 group-hover/cert:duration-200 animate-pulse"></div>
                <div className="relative bg-gradient-to-b from-amber-50 to-amber-100 border-4 border-amber-200 rounded-lg p-8 mb-8 shadow-lg">
                  {/* Sparkle effects */}
                  <div className="absolute top-2 left-2 text-xl animate-bounce delay-75">✨</div>
                  <div className="absolute top-2 right-2 text-xl animate-bounce delay-150">✨</div>
                  <div className="absolute bottom-2 left-2 text-xl animate-bounce delay-300">✨</div>
                  <div className="absolute bottom-2 right-2 text-xl animate-bounce delay-500">✨</div>

                  <div className="text-amber-900">
                    <p className="text-sm font-semibold uppercase tracking-widest mb-4">
                      🎓 Certificate of Completion
                    </p>
                    <p className="text-2xl font-bold mb-6">{studentName}</p>
                    <p className="text-base mb-4">
                      has successfully completed the course:
                    </p>
                    <p className="text-xl font-semibold mb-6">{courseTitle}</p>
                    <p className="text-base mb-4">
                      Dreyfus Stage: {dreyfusStage}
                    </p>
                    <p className="text-sm opacity-75">
                      {completionDate ? (
                        completionDate.includes('T') || completionDate.includes('-')
                          ? new Date(completionDate.includes('T') ? completionDate : `${completionDate}T00:00:00`).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })
                          : completionDate
                      ) : 'Recent'}
                    </p>
                    <div className="mt-6 pt-6 border-t border-amber-300">
                      <p className="text-xs font-mono opacity-75">
                        Certificate #{certificateNumber}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social Sharing */}
              <div className="mb-8">
                <p className="text-gray-700 font-semibold mb-4">
                  Share Your Achievement:
                </p>
                <div className="flex flex-wrap gap-3 justify-center">
                  <Button
                    onClick={shareOnLinkedIn}
                    variant="outline"
                    className="gap-2"
                    aria-label="Share on LinkedIn"
                  >
                    <Share2 className="w-4 h-4" />
                    LinkedIn
                  </Button>
                  <Button
                    onClick={shareOnTwitter}
                    variant="outline"
                    className="gap-2"
                    aria-label="Share on Twitter"
                  >
                    <Share2 className="w-4 h-4" />
                    Twitter
                  </Button>
                  <Button
                    onClick={shareOnFacebook}
                    variant="outline"
                    className="gap-2"
                    aria-label="Share on Facebook"
                  >
                    <Share2 className="w-4 h-4" />
                    Facebook
                  </Button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={() => onViewCertificate(certificateId)}
                  className="w-full gap-2 flex-1"
                  size="lg"
                  aria-label="View Certificate"
                >
                  <Eye className="w-4 h-4" />
                  View Certificate
                </Button>
                <Button
                  onClick={handleContinueLearning}
                  variant="secondary"
                  size="lg"
                  className="flex-1 gap-2"
                  aria-label="Continue Learning"
                >
                  Continue Learning
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default CertificateCelebrationModal;
