/**
 * DreyfusRequirementsBreakdown Component
 * Shows detailed breakdown of courses and assessments needed
 */

'use client'

interface DreyfusRequirementsBreakdownProps {
  coursesCompleted: number
  coursesNeeded: number
  assessmentsPassed: number
  assessmentsNeeded: number
}

export function DreyfusRequirementsBreakdown({
  coursesCompleted,
  coursesNeeded,
  assessmentsPassed,
  assessmentsNeeded,
}: DreyfusRequirementsBreakdownProps) {
  const coursesDone = coursesCompleted >= coursesNeeded
  const assessmentsDone = assessmentsPassed >= assessmentsNeeded

  return (
    <div className="space-y-3 text-left">
      {/* Courses completed */}
      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-3">
          <span className="text-lg">{coursesDone ? '✅' : '📚'}</span>
          <span className="font-medium text-gray-700">
            Courses completed at this stage:
          </span>
        </div>
        <div className="font-semibold text-gray-900">
          {coursesCompleted} / {coursesNeeded}
        </div>
      </div>

      {/* Assessments passed */}
      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-3">
          <span className="text-lg">{assessmentsDone ? '✅' : '📝'}</span>
          <span className="font-medium text-gray-700">Assessments passed ({assessmentsPassed}/{assessmentsNeeded}):</span>
        </div>
        <div className="font-semibold text-gray-900">
          {assessmentsPassed} / {assessmentsNeeded}
        </div>
      </div>
    </div>
  )
}
