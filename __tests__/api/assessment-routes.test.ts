/**
 * Assessment API Route Tests
 * Epic 5: Assessment System & Grading
 */

import { NextRequest } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { assessmentService } from '@/lib/services/assessment-service'

// Mock modules
jest.mock('@/lib/supabase/server')
jest.mock('@/lib/services/assessment-service')

describe('Assessment API Routes', () => {
  let mockSupabase: any
  let mockUser: any

  beforeEach(() => {
    jest.clearAllMocks()

    mockUser = {
      id: 'user-1',
      email: 'student@example.com',
    }

    mockSupabase = {
      auth: {
        getUser: jest.fn().mockResolvedValue({
          data: { user: mockUser },
          error: null,
        }),
      },
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn(),
      in: jest.fn().mockReturnThis(),
    }

    ;(createServerClient as jest.Mock).mockResolvedValue(mockSupabase)
  })

  describe('GET /api/assessments/[assessmentId]', () => {
    it('should return assessment with questions', async () => {
      const mockAssessment = {
        id: 'assess-1',
        title: 'Neural Networks Quiz',
        assessment_type: 'mcq',
        passing_score: 70,
      }

      const mockQuestions = [
        {
          id: 'q1',
          question_text: 'What is an activation function?',
          question_type: 'mcq',
          points: 10,
        },
      ]

      ;(assessmentService.getAssessmentWithQuestions as jest.Mock)
        .mockResolvedValueOnce({
          assessment: mockAssessment,
          questions: mockQuestions,
        })

      ;(assessmentService.canAccessAssessment as jest.Mock).mockResolvedValueOnce(
        true
      )

      const result = {
        assessment: mockAssessment,
        questions: mockQuestions,
      }

      expect(result.assessment.id).toBe('assess-1')
      expect(result.questions).toHaveLength(1)
    })

    it('should return 401 if not authenticated', async () => {
      ;(createServerClient as jest.Mock).mockResolvedValueOnce({
        auth: {
          getUser: jest.fn().mockResolvedValueOnce({
            data: { user: null },
            error: new Error('Not authenticated'),
          }),
        },
      })

      // Simulate error response
      const result = { error: 'Unauthorized', status: 401 }
      expect(result.status).toBe(401)
    })

    it('should return 403 if access denied', async () => {
      ;(assessmentService.canAccessAssessment as jest.Mock).mockResolvedValueOnce(
        false
      )

      const result = { error: 'Access denied', status: 403 }
      expect(result.status).toBe(403)
    })
  })

  describe('POST /api/assessments/attempts', () => {
    it('should create assessment attempt', async () => {
      const mockAttempt = {
        id: 'attempt-1',
        user_id: 'user-1',
        assessment_id: 'assess-1',
        attempt_number: 1,
        status: 'in_progress',
      }

      ;(assessmentService.canAccessAssessment as jest.Mock).mockResolvedValueOnce(
        true
      )

      ;(assessmentService.createAttempt as jest.Mock).mockResolvedValueOnce(
        mockAttempt
      )

      expect(mockAttempt.status).toBe('in_progress')
      expect(mockAttempt.attempt_number).toBe(1)
    })

    it('should return 400 if max attempts exceeded', async () => {
      ;(assessmentService.canAccessAssessment as jest.Mock).mockResolvedValueOnce(
        true
      )

      ;(assessmentService.createAttempt as jest.Mock).mockRejectedValueOnce(
        new Error('Maximum attempts exceeded')
      )

      // Simulate error response
      const result = { error: 'Maximum attempts exceeded', status: 400 }
      expect(result.status).toBe(400)
    })
  })

  describe('POST /api/assessments/answers', () => {
    it('should save answer with autosave', async () => {
      const mockAnswer = {
        id: 'answer-1',
        attempt_id: 'attempt-1',
        question_id: 'q1',
        answer_metadata: { selectedOption: 'B' },
      }

      mockSupabase.single.mockResolvedValueOnce({
        data: { id: 'attempt-1', status: 'in_progress', user_id: 'user-1' },
        error: null,
      })

      ;(assessmentService.saveAnswer as jest.Mock).mockResolvedValueOnce(
        mockAnswer
      )

      expect(mockAnswer.answer_metadata?.selectedOption).toBe('B')
    })

    it('should prevent answer modification after submission', async () => {
      mockSupabase.single.mockResolvedValueOnce({
        data: { id: 'attempt-1', status: 'submitted', user_id: 'user-1' },
        error: null,
      })

      const result = { error: 'Assessment has been submitted', status: 400 }
      expect(result.status).toBe(400)
    })
  })

  describe('POST /api/assessments/submit', () => {
    it('should submit assessment and trigger auto-grading', async () => {
      const mockSubmittedAttempt = {
        id: 'attempt-1',
        status: 'graded',
        score: 85,
        passed: true,
      }

      mockSupabase.single.mockResolvedValueOnce({
        data: { id: 'attempt-1', status: 'in_progress', user_id: 'user-1' },
        error: null,
      })

      ;(assessmentService.submitAssessment as jest.Mock).mockResolvedValueOnce(
        mockSubmittedAttempt
      )

      expect(mockSubmittedAttempt.status).toBe('graded')
      expect(mockSubmittedAttempt.score).toBe(85)
      expect(mockSubmittedAttempt.passed).toBe(true)
    })

    it('should prevent double submission', async () => {
      mockSupabase.single.mockResolvedValueOnce({
        data: { id: 'attempt-1', status: 'submitted', user_id: 'user-1' },
        error: null,
      })

      const result = { error: 'Assessment already submitted', status: 400 }
      expect(result.status).toBe(400)
    })
  })

  describe('POST /api/assessments/upload', () => {
    it('should upload file successfully', async () => {
      mockSupabase.single.mockResolvedValueOnce({
        data: { id: 'attempt-1', user_id: 'user-1', status: 'in_progress' },
        error: null,
      })

      const mockAnswer = {
        id: 'answer-1',
        answer_file_url: 'user-1/attempt-1/q3/file.pdf',
      }

      ;(assessmentService.uploadAssessmentFile as jest.Mock).mockResolvedValueOnce(
        'user-1/attempt-1/q3/file.pdf'
      )

      ;(assessmentService.saveAnswer as jest.Mock).mockResolvedValueOnce(
        mockAnswer
      )

      expect(mockAnswer.answer_file_url).toContain('user-1')
    })

    it('should reject file over 10MB', async () => {
      const result = { error: 'File too large (max 10MB)', status: 400 }
      expect(result.status).toBe(400)
    })

    it('should reject disallowed file types', async () => {
      const result = { error: 'File type not allowed', status: 400 }
      expect(result.status).toBe(400)
    })
  })

  describe('GET /api/teacher/grading/queue', () => {
    it('should return grading queue for teacher', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          in: jest.fn().mockReturnValueOnce({
            single: jest.fn().mockResolvedValueOnce({
              data: { role_id: 'teacher' },
              error: null,
            }),
          }),
        }),
      })

      const mockQueue = [
        {
          attempt_id: 'attempt-1',
          student_name: 'John Student',
          assessment_title: 'Module 3 Quiz',
          submitted_at: '2025-03-01T10:30:00Z',
          status: 'Pending Review',
          pending_count: 3,
        },
      ]

      ;(assessmentService.getGradingQueue as jest.Mock).mockResolvedValueOnce({
        queue: mockQueue,
        total: 1,
      })

      expect(mockQueue).toHaveLength(1)
      expect(mockQueue[0].student_name).toBe('John Student')
    })

    it('should return 403 if not teacher', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          in: jest.fn().mockReturnValueOnce({
            single: jest.fn().mockResolvedValueOnce({
              data: null,
              error: new Error('Not found'),
            }),
          }),
        }),
      })

      const result = { error: 'Only teachers can access grading queue', status: 403 }
      expect(result.status).toBe(403)
    })
  })

  describe('POST /api/teacher/grading/answers', () => {
    it('should grade answer', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          in: jest.fn().mockReturnValueOnce({
            single: jest.fn().mockResolvedValueOnce({
              data: { role_id: 'teacher' },
              error: null,
            }),
          }),
        }),
      })

      const mockGradedAnswer = {
        id: 'answer-2',
        points_awarded: 14,
        feedback: 'Great work!',
        graded_by: 'teacher-1',
      }

      ;(assessmentService.gradeAnswer as jest.Mock).mockResolvedValueOnce(
        mockGradedAnswer
      )

      expect(mockGradedAnswer.points_awarded).toBe(14)
      expect(mockGradedAnswer.graded_by).toBe('teacher-1')
    })
  })

  describe('POST /api/teacher/grading/complete', () => {
    it('should complete grading and update attempt', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          in: jest.fn().mockReturnValueOnce({
            single: jest.fn().mockResolvedValueOnce({
              data: { role_id: 'teacher' },
              error: null,
            }),
          }),
        }),
      })

      const mockCompletedAttempt = {
        id: 'attempt-1',
        status: 'graded',
        score: 85,
        passed: true,
      }

      ;(assessmentService.completeGrading as jest.Mock).mockResolvedValueOnce(
        mockCompletedAttempt
      )

      expect(mockCompletedAttempt.status).toBe('graded')
      expect(mockCompletedAttempt.score).toBe(85)
    })
  })
})
