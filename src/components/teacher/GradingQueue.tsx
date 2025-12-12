/**
 * Teacher Grading Queue Component
 * Story 5.9: Teacher Bulk Feedback & Grading Efficiency
 */

'use client'

import React, { useEffect, useState } from 'react'
import { StudentAnswer, TeacherFeedbackTemplate, GradingQueue } from '@/types/assessment'

interface GradingQueueProps {
  assessmentId: string
  courseId: string
}

export const GradingQueueComponent: React.FC<GradingQueueProps> = ({
  assessmentId,
  courseId,
}) => {
  const [queue, setQueue] = useState<GradingQueue | null>(null)
  const [templates, setTemplates] = useState<TeacherFeedbackTemplate[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null)
  const [currentAnswer, setCurrentAnswer] = useState<StudentAnswer | null>(null)
  const [pointsAwarded, setPointsAwarded] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [saveAsTemplate, setSaveAsTemplate] = useState(false)
  const [templateName, setTemplateName] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        // Fetch grading queue
        const queueResponse = await fetch(
          `/api/teacher/grading-queue?assessmentId=${assessmentId}`,
          {
            headers: {
              'x-user-id': 'current-user-id', // Would come from auth context
            },
          }
        )
        if (queueResponse.ok) {
          const queueData = await queueResponse.json()
          setQueue(queueData)
        }

        // Fetch feedback templates
        const templatesResponse = await fetch(
          '/api/teacher/feedback-templates',
          {
            headers: {
              'x-user-id': 'current-user-id',
            },
          }
        )
        if (templatesResponse.ok) {
          const templatesData = await templatesResponse.json()
          setTemplates(templatesData)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [assessmentId])

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find(t => t.id === templateId)
    if (template) {
      setFeedback(template.template_text)
      setSelectedTemplate(templateId)
    }
  }

  const handleGradeAndNext = async () => {
    if (!currentAnswer) return

    try {
      const response = await fetch('/api/teacher/grade-answer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'current-user-id',
        },
        body: JSON.stringify({
          answerId: currentAnswer.id,
          pointsAwarded,
          feedback,
          saveAsTemplate,
          templateName: saveAsTemplate ? templateName : undefined,
        }),
      })

      if (response.ok) {
        // Move to next answer
        setPointsAwarded(0)
        setFeedback('')
        setSaveAsTemplate(false)
        setTemplateName('')
        setSelectedTemplate(null)
        // Fetch next answer in queue
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to grade')
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading grading queue...</div>
  }

  if (error) {
    return <div className="text-center py-8 text-red-600">{error}</div>
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <h1 className="text-3xl font-bold mb-6">Teacher Grading Queue</h1>

      {queue && (
        <div className="mb-6 bg-blue-50 p-4 rounded">
          <p className="text-gray-700">
            Course: {queue.assessment_title} • Pending: {queue.pending_count} •
            Graded: {queue.graded_count} • Total: {queue.total_count}
          </p>
          <p className="text-gray-600 text-sm mt-2">
            Quick Grade Mode: <span className="font-semibold">ON</span> •
            Keyboard shortcuts enabled
          </p>
        </div>
      )}

      {currentAnswer && (
        <div className="space-y-6">
          {/* Student Context */}
          <div className="bg-gray-50 p-4 rounded border-l-4 border-blue-500">
            <p className="font-semibold">{queue?.student_name}</p>
            <p className="text-sm text-gray-600">
              Age: {queue?.student_age_group} • Dreyfus: {queue?.student_dreyfus_stage}
            </p>
            <p className="text-sm text-gray-600">
              Submitted: {new Date(queue?.submitted_at || '').toLocaleString()}
            </p>
          </div>

          {/* Points Input with Keyboard Shortcuts */}
          <div className="form-group">
            <label className="block font-semibold mb-2">Points Earned</label>
            <input
              type="number"
              value={pointsAwarded}
              onChange={e => setPointsAwarded(parseInt(e.target.value))}
              className="w-24 px-3 py-2 border rounded"
              onKeyDown={e => {
                if (e.key === 'f' || e.key === 'F') {
                  setPointsAwarded(10) // Full points (configurable)
                  e.preventDefault()
                } else if (e.key === 'h' || e.key === 'H') {
                  setPointsAwarded(5) // Half points (configurable)
                  e.preventDefault()
                }
              }}
            />
            <p className="text-xs text-gray-600 mt-1">
              [F] Full Points • [H] Half Points
            </p>
          </div>

          {/* Feedback Textarea */}
          <div className="form-group">
            <label className="block font-semibold mb-2">Feedback</label>
            <textarea
              value={feedback}
              onChange={e => setFeedback(e.target.value)}
              className="w-full px-3 py-2 border rounded h-24 resize-none"
            />
          </div>

          {/* Feedback Templates */}
          <div className="form-group">
            <label className="block font-semibold mb-2">Feedback Templates</label>
            <select
              value={selectedTemplate || ''}
              onChange={e => handleTemplateSelect(e.target.value)}
              className="w-full px-3 py-2 border rounded"
            >
              <option value="">Select template...</option>
              {templates.map(t => (
                <option key={t.id} value={t.id}>
                  {t.template_name}
                </option>
              ))}
            </select>
          </div>

          {/* Save as Template */}
          <div className="form-group border p-4 rounded bg-gray-50">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={saveAsTemplate}
                onChange={e => setSaveAsTemplate(e.target.checked)}
                className="mr-2"
              />
              <span className="font-semibold">Save as Template</span>
            </label>
            {saveAsTemplate && (
              <input
                type="text"
                placeholder="Template name"
                value={templateName}
                onChange={e => setTemplateName(e.target.value)}
                className="w-full px-3 py-2 border rounded mt-2"
              />
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleGradeAndNext}
              className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Grade & Next [Enter]
            </button>
            <button
              className="px-6 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Save Draft [Ctrl+S]
            </button>
            <button
              className="px-6 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
            >
              Cancel [Esc]
            </button>
          </div>

          {/* Keyboard Shortcuts Reference */}
          <div className="bg-blue-50 p-4 rounded text-sm text-gray-700">
            <p className="font-semibold mb-2">Keyboard Shortcuts:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>[Enter] = Grade & Next</li>
              <li>[Tab] = Navigate between fields</li>
              <li>[F] = Full Points</li>
              <li>[H] = Half Points</li>
              <li>[Ctrl+S] = Save Draft</li>
              <li>[Esc] = Exit</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
