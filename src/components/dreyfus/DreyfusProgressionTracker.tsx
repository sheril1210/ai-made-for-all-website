/**
 * DreyfusProgressionTracker Component
 * Story 6.2: Dreyfus Progression Tracker & Dashboard Visualization
 * Main widget showing user's Dreyfus stage progression with visual indicators
 */

'use client'

import { useDreyfusProgression } from '@/hooks/useDreyfusProgression'
import { DreyfusStageIndicator } from './DreyfusStageIndicator'
import { DreyfusProgressBar } from './DreyfusProgressBar'
import { DreyfusRequirementsBreakdown } from './DreyfusRequirementsBreakdown'
import { StageRequirementCards } from './StageRequirementCards'
import { LevelUpCelebration } from './LevelUpCelebration'
import { useState } from 'react'

export function DreyfusProgressionTracker() {
  const { progression, metrics, stageRequirements, loading, error } =
    useDreyfusProgression()
  const [showCelebration, setShowCelebration] = useState(false)
  const [previousStage, setPreviousStage] = useState<string | null>(null)

  // Monitor for stage advancement
  if (
    progression &&
    previousStage &&
    previousStage !== progression.current_stage &&
    !showCelebration
  ) {
    setShowCelebration(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4" aria-hidden="true" />
          <p className="text-gray-700">Loading your progress...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <p className="text-red-700">Failed to load progression data</p>
        <p className="text-red-600 text-sm mt-2">{error.message}</p>
      </div>
    )
  }

  if (!progression || !metrics) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
        <p className="text-gray-700">Unable to load your progression</p>
      </div>
    )
  }

  return (
    <>
      <section className="space-y-8" aria-labelledby="learning-journey-heading">
        {/* Main progression section */}
        <div className="bg-white rounded-lg border border-gray-200 p-8 shadow-sm">
          <h2 id="learning-journey-heading" className="text-2xl font-bold text-gray-900 mb-8">
            Your Learning Journey
          </h2>

          {/* Horizontal progression path */}
          <DreyfusStageIndicator
            currentStage={progression.current_stage}
            stageRequirements={stageRequirements}
          />

          {/* Current stage display */}
          <div className="mt-8 text-center">
            <div className="text-lg font-semibold text-gray-900 mb-4">
              Current Stage: {getStageEmoji(progression.current_stage)}{' '}
              {capitalizeStage(progression.current_stage)}
            </div>

            {/* Progress to next stage */}
            {metrics.next_stage && (
              <div className="space-y-4">
                <div className="text-gray-700 mb-6">
                  <p className="font-medium mb-2">
                    Progress to {capitalizeStage(metrics.next_stage)}:
                  </p>
                  <DreyfusProgressBar progress={metrics.progress_percentage} />
                  <p className="text-sm text-gray-600 mt-2">
                    {metrics.progress_percentage}% complete
                  </p>
                </div>

                {/* Requirements breakdown */}
                <DreyfusRequirementsBreakdown
                  coursesCompleted={metrics.courses_completed_at_stage}
                  coursesNeeded={metrics.requirements.courses_needed}
                  assessmentsPassed={metrics.assessments_passed}
                  assessmentsNeeded={metrics.requirements.assessments_needed}
                />
              </div>
            )}

            {/* Motivational message */}
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-900 text-lg">
                💬 "{metrics.motivational_message}"
              </p>
            </div>
          </div>
        </div>

        {/* Stage requirements cards */}
        <section className="bg-white rounded-lg border border-gray-200 p-8 shadow-sm" aria-labelledby="stage-requirements-heading">
          <h2 id="stage-requirements-heading" className="text-xl font-bold text-gray-900 mb-6">
            Stage Requirements
          </h2>
          <StageRequirementCards
            currentStage={progression.current_stage}
            stageRequirements={stageRequirements}
            metrics={metrics}
          />
        </section>
      </section>

      {/* Level up celebration modal */}
      {showCelebration && progression.current_stage !== previousStage && (
        <LevelUpCelebration
          newStage={progression.current_stage}
          onClose={() => {
            setShowCelebration(false)
            setPreviousStage(progression.current_stage)
          }}
        />
      )}
    </>
  )
}

function capitalizeStage(stage: string): string {
  return stage.charAt(0).toUpperCase() + stage.slice(1)
}

function getStageEmoji(stage: string): string {
  const emojis: Record<string, string> = {
    beginner: '🌱',
    intermediate: '🌿',
    competent: '🌳',
    proficient: '🌲',
    expert: '⭐',
  }
  return emojis[stage] || '🌱'
}
