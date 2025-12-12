/**
 * Assessment Results Page Component
 * Story 5.7: Assessment Results Page for Students
 */

'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AssessmentResult, QuestionWithAnswers } from '@/types/assessment'

interface AssessmentResultsPageProps {
  assessmentId: string
  attemptId: string
}

export const AssessmentResultsPage: React.FC<AssessmentResultsPageProps> = ({
  assessmentId,
  attemptId,
}) => {
  const [result, setResult] = useState<AssessmentResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true)
        const response = await fetch(
          `/api/assessments/results?assessmentId=${assessmentId}&attemptId=${attemptId}`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              authorization: `Bearer ${await getAuthToken()}`,
            },
          }
        )

        if (!response.ok) {
          throw new Error('Failed to fetch results')
        }

        const data = await response.json()
        setResult(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    fetchResults()
  }, [assessmentId, attemptId])

  const getAuthToken = async () => {
    // Implementation would get actual auth token from session/context
    return ''
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>Loading assessment results...</p>
        </div>
      </div>
    )
  }

  if (error || !result) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center text-red-600">
          <h2 className="text-2xl font-bold mb-4">Error</h2>
          <p>{error || 'Failed to load results'}</p>
          <button
            onClick={() => router.back()}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Go Back
          </button>
        </div>
      </div>
    )
  }

  const percentage = result.attempt.score || 0
  const passed = result.attempt.passed
  const isPartiallyGraded = result.isPartiallyGraded

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header Card */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="text-center mb-8">
            {/* Pass/Fail Badge */}
            <div className="mb-6">
              {passed ? (
                <div className="text-6xl mb-4">✅</div>
              ) : (
                <div className="text-6xl mb-4">❌</div>
              )}
              <h1
                className={`text-4xl font-bold mb-4 ${
                  passed ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {passed ? 'PASSED' : 'FAILED'}
              </h1>
            </div>

            {/* Score Display */}
            <div className="text-5xl font-bold mb-2">
              {percentage}%
            </div>
            <div className="text-xl text-gray-600 mb-6">
              {result.attempt.score || 0}/{result.totalPoints} points
            </div>

            {/* Timestamps */}
            <div className="text-gray-600 mb-4">
              <p>Submitted: {new Date(result.attempt.submitted_at || result.attempt.started_at).toLocaleString()}</p>
              {result.assessment.passing_score && (
                <p>Passing Score: {result.assessment.passing_score}%</p>
              )}
            </div>

            {/* Partial Grade Warning */}
            {isPartiallyGraded && (
              <div className="bg-yellow-50 border border-yellow-200 rounded p-4 mt-4">
                <p className="text-yellow-800">
                  <strong>Preliminary Score - Awaiting Manual Review</strong>
                </p>
              </div>
            )}

            {/* Conditional Messages & Actions */}
            <div className="mt-8">
              {passed ? (
                <>
                  <p className="text-lg text-green-600 mb-4">
                    Congratulations! You passed this assessment.
                  </p>
                  <Link
                    href="/my-learning/dashboard"
                    className="inline-block px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                  >
                    Continue to Next Module →
                  </Link>
                </>
              ) : (
                <>
                  <p className="text-lg text-gray-700 mb-4">
                    You scored below the passing grade. Review the feedback and try again.
                  </p>
                  {result.attemptsRemaining !== null && (
                    <p className="text-gray-600 mb-4">
                      Attempts Remaining: {result.attemptsRemaining} of {result.assessment.max_attempts}
                    </p>
                  )}
                  {result.attemptsRemaining && result.attemptsRemaining > 0 ? (
                    <button
                      onClick={() => router.push(`/assessments/${assessmentId}/retry`)}
                      className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      Retry Assessment
                    </button>
                  ) : (
                    <p className="text-red-600 font-semibold">
                      Maximum attempts reached. Contact your teacher for help.
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Question Breakdown */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-6">Question Breakdown</h2>
          <div className="space-y-4">
            {result.questions.map((item: QuestionWithAnswers, index: number) => (
              <div
                key={item.question.id}
                className="bg-white rounded-lg shadow p-6 border-l-4 border-gray-300"
              >
                {/* Correctness Indicator */}
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-semibold">
                    {item.correctnessIndicator === 'correct' && '✓'}{' '}
                    {item.correctnessIndicator === 'incorrect' && '✗'}{' '}
                    {item.correctnessIndicator === 'partial' && '⊙'} Question{' '}
                    {index + 1} ({item.question.question_type.toUpperCase()})
                  </h3>
                  <div className="text-lg font-semibold text-gray-700">
                    {item.answer?.points_awarded || 0}/{item.question.points} points
                  </div>
                </div>

                {/* Question Text */}
                <p className="text-gray-700 mb-4">{item.question.question_text}</p>

                {/* Student Answer */}
                <div className="bg-gray-50 rounded p-4 mb-4">
                  <p className="text-sm text-gray-600 font-semibold mb-2">Your Answer:</p>
                  {item.question.question_type === 'mcq' ? (
                    <p className="text-gray-800">
                      {item.answer?.answer_metadata?.selectedOption &&
                        `${item.answer.answer_metadata.selectedOption}) `}
                      {item.answer?.answer_text || 'No answer provided'}
                    </p>
                  ) : item.question.question_type === 'file_upload' ? (
                    <p className="text-blue-600">
                      <a href={item.answer?.answer_file_url || '#'} target="_blank" rel="noopener noreferrer">
                        View Submitted File
                      </a>
                    </p>
                  ) : (
                    <p className="text-gray-800 whitespace-pre-wrap">
                      {item.answer?.answer_text || 'No answer provided'}
                    </p>
                  )}
                </div>

                {/* Correctness Indicator */}
                <div className="mb-4">
                  {item.correctnessIndicator === 'correct' && (
                    <p className="text-green-600 font-semibold">✓ Correct</p>
                  )}
                  {item.correctnessIndicator === 'incorrect' && (
                    <p className="text-red-600 font-semibold">✗ Incorrect</p>
                  )}
                  {item.correctnessIndicator === 'partial' && (
                    <p className="text-orange-600 font-semibold">⊙ Partial Credit</p>
                  )}
                </div>

                {/* Correct Answer for MCQ */}
                {item.correctnessIndicator === 'incorrect' && item.question.question_type === 'mcq' && (
                  <div className="bg-blue-50 rounded p-4 mb-4">
                    <p className="text-sm text-gray-600 font-semibold mb-2">Correct Answer:</p>
                    <p className="text-blue-800">
                      {item.correctAnswer && `${item.correctAnswer}) `}
                      {/* Answer text would come from question_metadata */}
                    </p>
                  </div>
                )}

                {/* Pending Status */}
                {item.answer?.graded_at === null && item.answer?.is_correct === null && (
                  <div className="bg-yellow-50 rounded p-4 mb-4">
                    <p className="text-yellow-800">Pending Teacher Review</p>
                  </div>
                )}

                {/* Teacher Feedback */}
                {item.answer?.feedback && (
                  <div className="bg-blue-50 rounded p-4">
                    <p className="text-sm text-gray-600 font-semibold mb-2">Teacher Feedback:</p>
                    <p className="text-gray-800">{item.answer.feedback}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
