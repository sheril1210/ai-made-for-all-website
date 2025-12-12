/**
 * Assessment Helper Functions & Utilities
 * Epic 5: Assessment System & Grading
 */

import { Assessment, StudentAssessmentAttempt, StudentAnswer, Question } from '@/types/assessment'

/**
 * Calculate assessment score from answers
 */
export function calculateAssessmentScore(
  answers: StudentAnswer[],
  questions: Question[]
): { score: number; passed: boolean; percentage: number } {
  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0)
  const earnedPoints = answers.reduce((sum, a) => sum + (a.points_awarded || 0), 0)
  const percentage = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0

  return {
    score: percentage,
    passed: false,
    percentage,
  }
}

/**
 * Check if assessment is partially graded
 */
export function isPartiallyGraded(answers: StudentAnswer[]): boolean {
  return answers.some(a => a.graded_at === null && a.is_correct === null)
}

/**
 * Calculate attempts remaining
 */
export function calculateAttemptsRemaining(
  currentAttemptNumber: number,
  maxAttempts: number | null
): number | null {
  if (maxAttempts === null) return null
  return Math.max(0, maxAttempts - currentAttemptNumber)
}

/**
 * Determine correctness indicator for an answer
 */
export function getCorrectnessIndicator(
  answer: StudentAnswer,
  questionPoints: number
): 'correct' | 'incorrect' | 'partial' | 'pending' {
  if (answer.graded_at === null || answer.is_correct === null) {
    return 'pending'
  }
  if (answer.is_correct === true) {
    return 'correct'
  }
  if (answer.points_awarded === 0) {
    return 'incorrect'
  }
  if (answer.points_awarded && answer.points_awarded < questionPoints) {
    return 'partial'
  }
  return 'incorrect'
}

/**
 * Format score display
 */
export function formatScoreDisplay(score: number, totalPoints: number): string {
  return `${score}% - ${Math.round((score / 100) * totalPoints)}/${totalPoints} points`
}

/**
 * Get pass/fail status badge
 */
export function getPassFailBadge(
  passed: boolean | null
): { text: string; color: string; icon: string } {
  if (passed === null) {
    return { text: 'PENDING', color: 'gray', icon: '⏳' }
  }
  if (passed) {
    return { text: 'PASSED', color: 'green', icon: '✅' }
  }
  return { text: 'FAILED', color: 'red', icon: '❌' }
}

/**
 * Sort questions by success rate (lowest first)
 */
export function sortQuestionsByDifficulty(
  questions: any[],
  ascending: boolean = true
): any[] {
  return [...questions].sort((a, b) => {
    const diff = a.successRate - b.successRate
    return ascending ? diff : -diff
  })
}

/**
 * Generate hints for failed questions
 */
export function generateHintsForRetry(
  previousAnswers: StudentAnswer[],
  questions: Question[]
): Record<string, { hint: string; wrongOptions: string[] }> {
  const hints: Record<string, { hint: string; wrongOptions: string[] }> = {}

  previousAnswers.forEach(answer => {
    if (answer.is_correct === false) {
      const question = questions.find(q => q.id === answer.question_id)
      if (question?.question_metadata?.hint) {
        hints[answer.question_id] = {
          hint: question.question_metadata.hint,
          wrongOptions: answer.answer_metadata?.selectedOption
            ? [answer.answer_metadata.selectedOption]
            : [],
        }
      }
    }
  })

  return hints
}

/**
 * Calculate grading summary statistics
 */
export function calculateGradingSummary(
  attempts: StudentAssessmentAttempt[]
): {
  totalGraded: number
  averageScore: number
  passRate: number
  distribution: Array<{
    range: string
    count: number
    percentage: number
  }>
} {
  const gradedAttempts = attempts.filter(a => a.status === 'graded')
  const passedCount = gradedAttempts.filter(a => a.passed).length
  const avgScore =
    gradedAttempts.length > 0
      ? Math.round(
          gradedAttempts.reduce((sum, a) => sum + (a.score || 0), 0) /
            gradedAttempts.length
        )
      : 0

  // Score distribution
  const distribution = [
    { range: '90-100%', count: 0, min: 90, max: 100 },
    { range: '80-89%', count: 0, min: 80, max: 89 },
    { range: '70-79%', count: 0, min: 70, max: 79 },
    { range: '60-69%', count: 0, min: 60, max: 69 },
    { range: 'Below 60%', count: 0, min: 0, max: 59 },
  ]

  gradedAttempts.forEach(attempt => {
    const score = attempt.score || 0
    const bucket = distribution.find(d => score >= d.min && score <= d.max)
    if (bucket) bucket.count++
  })

  const totalCount = gradedAttempts.length
  return {
    totalGraded: gradedAttempts.length,
    averageScore: avgScore,
    passRate:
      gradedAttempts.length > 0
        ? Math.round((passedCount / gradedAttempts.length) * 100)
        : 0,
    distribution: distribution.map(d => ({
      range: d.range,
      count: d.count,
      percentage: totalCount > 0 ? Math.round((d.count / totalCount) * 100) : 0,
    })),
  }
}

/**
 * Validate assessment before creation
 */
export function validateAssessment(assessment: Partial<Assessment>): {
  valid: boolean
  errors: Record<string, string>
} {
  const errors: Record<string, string> = {}

  if (!assessment.title?.trim()) {
    errors.title = 'Title is required'
  }

  if (assessment.passing_score === undefined || assessment.passing_score < 0 || assessment.passing_score > 100) {
    errors.passing_score = 'Passing score must be between 0-100'
  }

  if (assessment.max_attempts !== null && assessment.max_attempts !== undefined && assessment.max_attempts < 1) {
    errors.max_attempts = 'Max attempts must be at least 1'
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

/**
 * Convert score range to difficulty level
 */
export function getQuestionDifficultyLevel(successRate: number): 'easy' | 'medium' | 'hard' {
  if (successRate >= 75) return 'easy'
  if (successRate >= 50) return 'medium'
  return 'hard'
}

/**
 * Get recommendation for struggling student
 */
export function getStudentRecommendation(averageScore: number): string[] {
  const recommendations: string[] = []

  if (averageScore < 40) {
    recommendations.push('Intensive tutoring required')
    recommendations.push('Review foundational concepts')
  } else if (averageScore < 60) {
    recommendations.push('Additional practice problems')
    recommendations.push('Review key concepts')
  } else if (averageScore < 70) {
    recommendations.push('Office hours recommended')
    recommendations.push('Focus on weak topics')
  }

  return recommendations
}

/**
 * Format timestamp for display
 */
export function formatTimestamp(timestamp: string | null): string {
  if (!timestamp) return 'Not available'
  return new Date(timestamp).toLocaleString()
}

/**
 * Check if student can retry
 */
export function canRetry(
  attempt: StudentAssessmentAttempt,
  assessment: Assessment
): boolean {
  if (attempt.passed) return false
  if (!assessment.max_attempts) return true
  return attempt.attempt_number < assessment.max_attempts
}

/**
 * Get emoji indicator for score range
 */
export function getScoreEmoji(percentage: number): string {
  if (percentage >= 90) return '🌟'
  if (percentage >= 80) return '👍'
  if (percentage >= 70) return '✅'
  if (percentage >= 60) return '⚠️'
  return '❌'
}
