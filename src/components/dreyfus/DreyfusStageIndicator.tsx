/**
 * DreyfusStageIndicator Component
 * Visual horizontal progression path showing all 5 stages
 */

'use client'

import type { DreyfusStage } from '@/types/course'
import type { DreyfusStageRequirements } from '@/types/dreyfus'

interface DreyfusStageIndicatorProps {
  currentStage: DreyfusStage
  stageRequirements: DreyfusStageRequirements[]
}

const STAGES: DreyfusStage[] = ['beginner', 'intermediate', 'competent', 'proficient', 'expert']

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

function getStageStatus(
  stage: DreyfusStage,
  currentStage: DreyfusStage
): 'completed' | 'current' | 'locked' {
  const stageIndex = STAGES.indexOf(stage)
  const currentIndex = STAGES.indexOf(currentStage)

  if (stageIndex < currentIndex) return 'completed'
  if (stageIndex === currentIndex) return 'current'
  return 'locked'
}

export function DreyfusStageIndicator({
  currentStage,
  stageRequirements,
}: DreyfusStageIndicatorProps) {
  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Horizontal progression path */}
      <div className="flex items-center justify-between w-full max-w-4xl mx-auto px-4">
        {STAGES.map((stage, index) => {
          const status = getStageStatus(stage, currentStage)
          const isLast = index === STAGES.length - 1

          return (
            <div key={stage} className="flex items-center flex-1">
              {/* Stage bubble */}
              <div
                className={`
                flex items-center justify-center w-14 h-14 rounded-full font-bold text-2xl
                transition-all duration-200
                ${status === 'completed'
                    ? 'bg-green-100 text-green-700 border-2 border-green-500'
                    : status === 'current'
                      ? 'bg-blue-100 text-blue-700 border-2 border-blue-500 ring-2 ring-blue-300'
                      : 'bg-gray-100 text-gray-500 border-2 border-gray-300 opacity-60'
                  }
                `}
                aria-label={`${capitalizeStage(stage)} - ${capitalizeStage(status)}`}
                aria-current={status === 'current' ? 'step' : undefined}
              >
                <span aria-hidden="true">
                  {status === 'completed' && '✅'}
                  {status === 'current' && '●'}
                  {status === 'locked' && '🔒'}
                </span>
              </div>

              {/* Emoji and stage name */}
              <div className="ml-3 flex-1">
                <div className="text-2xl" aria-hidden="true">{getStageEmoji(stage)}</div>
                <div className="text-sm font-medium text-gray-700 mt-1">
                  {capitalizeStage(stage)}
                </div>
              </div>

              {/* Connecting line (if not last) */}
              {!isLast && (
                <div
                  className={`
                  h-1 flex-1 mx-2 rounded-full
                  ${status === 'completed' ? 'bg-green-400' : 'bg-gray-300'}
                  `}
                  aria-hidden="true"
                />
              )}
            </div>
          )
        })}
      </div>

      {/* "You are here" indicator */}
      <div className="text-center text-gray-600 text-sm" aria-hidden="true">
        <p>↑ You are here</p>
      </div>
    </div>
  )
}
