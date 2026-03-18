/**
 * DreyfusProgressBar Component
 * Visual progress bar showing progression to next stage
 */

'use client'

import { useEffect, useState } from 'react'

interface DreyfusProgressBarProps {
  progress: number // 0-100
  animated?: boolean
  showLabel?: boolean
}

export function DreyfusProgressBar({
  progress,
  animated = true,
  showLabel = true,
}: DreyfusProgressBarProps) {
  const [displayProgress, setDisplayProgress] = useState(0)

  useEffect(() => {
    if (!animated) {
      setDisplayProgress(progress)
      return
    }

    // Animate progress bar
    const timer = setTimeout(() => setDisplayProgress(progress), 100)
    return () => clearTimeout(timer)
  }, [progress, animated])

  return (
    <div className="space-y-2">
      <div 
        className="w-full bg-gray-200 rounded-full h-3 overflow-hidden"
        role="progressbar"
        aria-valuenow={displayProgress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Dreyfus stage progression"
      >
        <div
          className={`h-full rounded-full bg-gradient-to-r from-green-400 to-green-500 transition-all ${animated ? 'duration-200 ease-out' : 'duration-0'
            }`}
          style={{ width: `${displayProgress}%` }}
        />
      </div>
      {showLabel && (
        <div className="text-right">
          <span className="text-sm font-semibold text-gray-700">
            {Math.round(displayProgress)}%
          </span>
        </div>
      )}
    </div>
  )
}
