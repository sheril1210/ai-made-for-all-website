/**
 * StageRequirementCards Component
 * Shows requirements for each stage in card format
 */

'use client'

import type { DreyfusStage } from '@/types/course'
import type { DreyfusStageRequirements, ProgressionMetrics } from '@/types/dreyfus'

interface StageRequirementCardsProps {
  currentStage: DreyfusStage
  stageRequirements: DreyfusStageRequirements[]
  metrics: ProgressionMetrics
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

export function StageRequirementCards({
  currentStage,
  stageRequirements,
  metrics,
}: StageRequirementCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      {STAGES.map((stage) => {
        const status = getStageStatus(stage, currentStage)
        const requirements = stageRequirements.find((r) => r.stage === stage)

        const statusDisplay =
          status === 'completed'
            ? { label: '✅ COMPLETED', bgColor: 'bg-green-50', borderColor: 'border-green-200' }
            : status === 'current'
              ? { label: '● IN PROGRESS', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' }
              : { label: '🔒 LOCKED', bgColor: 'bg-gray-50', borderColor: 'border-gray-200' }

        return (
          <div
            key={stage}
            className={`rounded-lg border-2 p-4 ${statusDisplay.bgColor} ${statusDisplay.borderColor}`}
          >
            <div className="text-center space-y-3">
              <div className="text-2xl">{getStageEmoji(stage)}</div>
              <div className="font-semibold text-gray-900">
                {capitalizeStage(stage)}
              </div>
              <div className="text-sm font-medium text-gray-700">
                {statusDisplay.label}
              </div>

              {requirements && stage !== 'beginner' && (
                <div className="text-xs text-gray-600 space-y-1 mt-3">
                  <div>• {requirements.required_courses} course</div>
                  <div>• {requirements.required_assessments} assess.</div>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
