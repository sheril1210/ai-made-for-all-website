/**
 * LevelUpCelebration Component
 * Celebratory modal shown when user advances to new stage
 */

'use client'

import { useEffect, useState } from 'react'
import type { DreyfusStage } from '@/types/course'
import { useAccessibility } from '@/contexts/AccessibilityContext'
import { cn } from '@/lib/utils'

interface LevelUpCelebrationProps {
  newStage: DreyfusStage
  onClose: () => void
}

function getStageEmoji(stage: DreyfusStage): string {
  const emojis: Record<DreyfusStage, string> = {
    beginner: '🌱',
    intermediate: '🌿',
    competent: '🌳',
    proficient: '🌲',
    expert: '⭐',
  }
  return emojis[stage]
}

function capitalizeStage(stage: string): string {
  return stage.charAt(0).toUpperCase() + stage.slice(1)
}

function getCelebrationMessage(stage: DreyfusStage): string {
  const messages: Record<DreyfusStage, string> = {
    beginner:
      "You're on your way to becoming an AI expert. Keep growing and learning!",
    intermediate:
      "You've mastered the fundamentals! Ready for more advanced concepts.",
    competent:
      'Your expertise is growing. Keep building on this solid foundation.',
    proficient:
      'You are becoming a true expert. Continue sharing your knowledge with others.',
    expert:
      'Congratulations on reaching the highest level! You are now an AI expert.',
  }
  return messages[stage]
}

export function LevelUpCelebration({ newStage, onClose }: LevelUpCelebrationProps) {
  const { settings } = useAccessibility();
  const isReducedMotion = settings?.reducedMotion ?? false;
  const [showConfetti, setShowConfetti] = useState(!isReducedMotion);

  useEffect(() => {
    setShowConfetti(!isReducedMotion);
  }, [isReducedMotion]);

  return (
    <div className={cn(
      "fixed inset-0 bg-black/60 flex items-center justify-center z-50",
      !isReducedMotion && "animate-in fade-in duration-300"
    )}>
      {/* Confetti animation */}
      {showConfetti && <Confetti />}

      {/* Celebration modal */}
      <div className={cn(
        "bg-white rounded-lg shadow-2xl p-8 max-w-md w-full mx-4",
        !isReducedMotion ? "animate-in zoom-in duration-500" : "modal-animate"
      )}>
        <div className="text-center space-y-6">
          {/* Celebration emojis */}
          <div className="text-5xl">
            ✨ 🎉 ✨
          </div>

          {/* Level up heading */}
          <h2 className="text-4xl font-bold text-gray-900">
            LEVEL UP!
          </h2>

          {/* Stage advancement message */}
          <div className="space-y-2">
            <p className="text-xl text-gray-700">
              You've Advanced to{' '}
              <span className="font-bold">
                {capitalizeStage(newStage)} {getStageEmoji(newStage)}
              </span>
            </p>
            <p className="text-gray-600">
              {getCelebrationMessage(newStage)}
            </p>
          </div>

          {/* Motivational footer */}
          <div className="text-sm text-gray-500">
            Keep learning and growing! 🚀
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg transition"
            >
              View My Progress
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-900 font-semibold py-2 px-4 rounded-lg transition"
            >
              Continue Learning
            </button>
          </div>

          {/* Closing emoji */}
          <div className={cn(
            "text-5xl",
            !isReducedMotion && "animate-bounce"
          )}>
            {getStageEmoji(newStage)}
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Confetti animation component
 */
function Confetti() {
  const confettiPieces = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.5,
    duration: 2 + Math.random() * 1,
  }))

  return (
    <div className="fixed inset-0 pointer-events-none">
      {confettiPieces.map((piece) => (
        <div
          key={piece.id}
          className="absolute w-2 h-2 rounded-full animate-in fade-out"
          style={{
            left: `${piece.left}%`,
            top: '-10px',
            backgroundColor: [
              '#FFD700',
              '#FF6B6B',
              '#4ECDC4',
              '#45B7D1',
              '#FFA07A',
            ][piece.id % 5],
            animation: `fall ${piece.duration}s linear ${piece.delay}s forwards`,
          }}
        />
      ))}
      <style>{`
        @keyframes fall {
          to {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  )
}
