/**
 * Assessment Analytics Dashboard Component
 * Story 5.11: Assessment Analytics Dashboard for Teachers
 */

'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'

interface AnalyticsData {
  overallPerformance: {
    assessmentBreakdown: any[]
    averagePassRate: number
    totalAssessmentsTaken: number
    pendingGradingCount: number
  }
  studentPerformance: any[]
  strugglingStudents: any[]
}

interface AssessmentAnalyticsDashboardProps {
  courseId: string
}

export const AssessmentAnalyticsDashboard: React.FC<AssessmentAnalyticsDashboardProps> = ({
  courseId,
}) => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'questions' | 'students'>('overview')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        setLoading(true)
        const response = await fetch(
          `/api/teacher/assessment-analytics?courseId=${courseId}`,
          {
            headers: {
              'x-user-id': 'current-user-id',
            },
          }
        )

        if (!response.ok) {
          throw new Error('Failed to load analytics')
        }

        const data = await response.json()
        setAnalytics(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    loadAnalytics()
  }, [courseId])

  if (loading) {
    return <div className="text-center py-8">Loading analytics...</div>
  }

  if (error) {
    return <div className="text-center py-8 text-red-600">{error}</div>
  }

  if (!analytics) {
    return <div className="text-center py-8">No analytics available</div>
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <h1 className="text-3xl font-bold mb-6">Assessment Analytics</h1>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 font-semibold ${
            activeTab === 'overview'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600'
          }`}
        >
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('questions')}
          className={`px-4 py-2 font-semibold ${
            activeTab === 'questions'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600'
          }`}
        >
          Question Analysis
        </button>
        <button
          onClick={() => setActiveTab('students')}
          className={`px-4 py-2 font-semibold ${
            activeTab === 'students'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600'
          }`}
        >
          Student Performance
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Key Metrics */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-blue-50 p-6 rounded-lg">
              <p className="text-gray-600 font-semibold mb-2">Pass Rate</p>
              <p className="text-4xl font-bold text-blue-600">
                {analytics.overallPerformance.averagePassRate}%
              </p>
            </div>
            <div className="bg-green-50 p-6 rounded-lg">
              <p className="text-gray-600 font-semibold mb-2">Assessments Graded</p>
              <p className="text-4xl font-bold text-green-600">
                {analytics.overallPerformance.totalAssessmentsTaken}
              </p>
            </div>
            <div className="bg-orange-50 p-6 rounded-lg">
              <p className="text-gray-600 font-semibold mb-2">Pending Review</p>
              <p className="text-4xl font-bold text-orange-600">
                {analytics.overallPerformance.pendingGradingCount}
              </p>
            </div>
          </div>

          {/* Assessment Breakdown */}
          <div>
            <h2 className="text-2xl font-bold mb-4">Assessment Breakdown</h2>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold">Assessment</th>
                    <th className="px-6 py-3 text-left font-semibold">Avg Score</th>
                    <th className="px-6 py-3 text-left font-semibold">Pass Rate</th>
                    <th className="px-6 py-3 text-left font-semibold">Attempts</th>
                    <th className="px-6 py-3 text-left font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.overallPerformance.assessmentBreakdown.map(assessment => (
                    <tr key={assessment.assessment_id} className="border-t">
                      <td className="px-6 py-3">{assessment.title}</td>
                      <td className="px-6 py-3 font-semibold">{assessment.averageScore}%</td>
                      <td className="px-6 py-3 font-semibold">{assessment.passRate}%</td>
                      <td className="px-6 py-3">{assessment.attemptCount}</td>
                      <td className="px-6 py-3">
                        <Link
                          href={`/teacher/analytics/assessments/${assessment.assessment_id}/details`}
                          className="text-blue-600 hover:underline"
                        >
                          Analysis
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Questions Tab */}
      {activeTab === 'questions' && (
        <div>
          <h2 className="text-2xl font-bold mb-4">Question-Level Analysis</h2>
          <p className="text-gray-600 mb-6">
            Sort by: Lowest Success Rate (showing most difficult first)
          </p>

          <div className="space-y-4">
            {analytics.overallPerformance.assessmentBreakdown.map(assessment =>
              assessment.questionAnalytics.map((q: any) => (
                <div
                  key={q.question_id}
                  className="border rounded-lg p-4"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-semibold">{q.questionText}</p>
                      <p className="text-sm text-gray-600">
                        Type: {q.questionType} • Points: {q.points}
                      </p>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-3 rounded mb-3">
                    <p className="text-sm font-semibold">Average Score: {q.averageScore}%</p>
                    <p className="text-sm text-gray-600">
                      Success Rate: {q.successRate}% of students got {'>'} 70%
                    </p>
                  </div>

                  {q.successRate < 50 && (
                    <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
                      <p className="text-sm text-yellow-800 font-semibold">
                        ⚠ This question was challenging for most students
                      </p>
                      <p className="text-sm text-yellow-700 mt-1">
                        💡 Consider: Revisit this topic in next lecture
                      </p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Student Performance Tab */}
      {activeTab === 'students' && (
        <div>
          <h2 className="text-2xl font-bold mb-4">Student Performance</h2>

          {/* Struggling Students */}
          {analytics.strugglingStudents.length > 0 && (
            <div className="mb-8">
              <h3 className="text-xl font-bold mb-4 text-orange-600">
                Struggling Students {'<'} 70% average
              </h3>
              <div className="space-y-4">
                {analytics.strugglingStudents.map(student => (
                  <div
                    key={student.user_id}
                    className="border rounded-lg p-4 bg-orange-50"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-semibold">{student.user_id}</p>
                        <p className="text-sm text-gray-600">
                          Average: {student.averageScore}% • Completed: {student.assessmentsCompleted} •
                          Failed: {student.failedAttempts}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700">
                        View Profile
                      </button>
                      <button className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700">
                        Send Message
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All Student Performance Table */}
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold">Student</th>
                  <th className="px-6 py-3 text-left font-semibold">Avg Score</th>
                  <th className="px-6 py-3 text-left font-semibold">Completed</th>
                  <th className="px-6 py-3 text-left font-semibold">Failed</th>
                  <th className="px-6 py-3 text-left font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {analytics.studentPerformance.map(student => (
                  <tr key={student.user_id} className="border-t">
                    <td className="px-6 py-3">{student.user_id}</td>
                    <td className="px-6 py-3 font-semibold">{student.averageScore}%</td>
                    <td className="px-6 py-3">{student.assessmentsCompleted}</td>
                    <td className="px-6 py-3">{student.failedAttempts}</td>
                    <td className="px-6 py-3">
                      <button className="text-blue-600 hover:underline text-sm">
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Export Button */}
      <div className="mt-8 flex gap-4">
        <button className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          Export Report
        </button>
        <button className="px-6 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400">
          Close
        </button>
      </div>
    </div>
  )
}
