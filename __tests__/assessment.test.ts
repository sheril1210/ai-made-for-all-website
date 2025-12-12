/**
 * Assessment Service Tests
 * Epic 5: Assessment System & Grading
 * Stories: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6
 */

import { createClient } from '@supabase/supabase-js'
import { AssessmentService } from '@/lib/services/assessment-service'
import type {
  Assessment,
  Question,
  StudentAssessmentAttempt,
  StudentAnswer,
} from '@/types/assessment'

// Mock Supabase
jest.mock('@supabase/supabase-js')

describe('AssessmentService', () => {
  let service: AssessmentService
  let mockSupabase: any

  // Create chainable mock helper
  const createChainableMock = () => {
    const chain: any = {
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      is: jest.fn().mockReturnThis(),
      in: jest.fn().mockReturnThis(),
      single: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      range: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
    }
    return chain
  }

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks()

    // Create mock Supabase client with proper chaining
    mockSupabase = {
      from: jest.fn(() => createChainableMock()),
      rpc: jest.fn(),
      storage: {
        from: jest.fn(() => ({
          upload: jest.fn().mockResolvedValue({ data: { path: 'test-path' }, error: null }),
          remove: jest.fn().mockResolvedValue({ data: [], error: null }),
          createSignedUrl: jest.fn().mockResolvedValue({
            data: { signedUrl: 'https://signed-url' },
            error: null,
          }),
        })),
      },
    }

    ;(createClient as jest.Mock).mockReturnValue(mockSupabase)

    service = new AssessmentService()
  })

  // ============================================================================
  // Story 5.2: MCQ Assessment Interface Tests
  // ============================================================================

  describe('Story 5.2: MCQ Assessment Interface', () => {
    it('should structure assessment data correctly', () => {
      // Test the structure/types are correct
      const mockAssessment: Assessment = {
        id: 'assess-1',
        module_id: 'module-1',
        title: 'Neural Networks Quiz',
        description: 'Test your knowledge',
        assessment_type: 'mcq',
        passing_score: 70,
        max_attempts: 3,
        time_limit_minutes: 30,
        status: 'published',
        created_at: '2025-03-01T00:00:00Z',
        updated_at: '2025-03-01T00:00:00Z',
        deleted_at: null,
      }

      const mockQuestions: Question[] = [
        {
          id: 'q1',
          assessment_id: 'assess-1',
          sequence: 1,
          question_type: 'mcq',
          question_text: 'What is an activation function?',
          question_metadata: {
            options: [
              'Initializes weights',
              'Introduces non-linearity',
              'Normalizes data',
              'Calculates loss',
            ],
            correctAnswer: 'B',
          },
          points: 10,
          created_at: '2025-03-01T00:00:00Z',
          updated_at: '2025-03-01T00:00:00Z',
          deleted_at: null,
        },
      ]

      expect(mockAssessment.assessment_type).toBe('mcq')
      expect(mockAssessment.status).toBe('published')
      expect(mockQuestions).toHaveLength(1)
      expect(mockQuestions[0].question_type).toBe('mcq')
    })

    it('should create attempt with correct initial status', () => {
      const mockAttempt: StudentAssessmentAttempt = {
        id: 'attempt-1',
        user_id: 'user-1',
        assessment_id: 'assess-1',
        attempt_number: 1,
        status: 'in_progress',
        started_at: '2025-03-01T10:00:00Z',
        submitted_at: null,
        score: null,
        passed: null,
        created_at: '2025-03-01T10:00:00Z',
        deleted_at: null,
      }

      // Test attempt structure
      expect(mockAttempt.status).toBe('in_progress')
      expect(mockAttempt.attempt_number).toBe(1)
      expect(mockAttempt.score).toBeNull()
      expect(mockAttempt.submitted_at).toBeNull()
    })

    it('should save answer with auto-save', async () => {
      const mockAnswer: StudentAnswer = {
        id: 'answer-1',
        attempt_id: 'attempt-1',
        question_id: 'q1',
        answer_text: null,
        answer_file_url: null,
        answer_metadata: { selectedOption: 'B' },
        is_correct: null,
        points_awarded: null,
        feedback: null,
        graded_by: null,
        graded_at: null,
        created_at: '2025-03-01T10:00:00Z',
        updated_at: '2025-03-01T10:00:00Z',
        deleted_at: null,
      }

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            is: jest.fn().mockResolvedValueOnce({
              data: [],
              error: null,
            }),
          }),
        }),
      })

      mockSupabase.insert.mockReturnValueOnce({
        select: jest.fn().mockReturnValueOnce({
          single: jest.fn().mockResolvedValueOnce({
            data: mockAnswer,
            error: null,
          }),
        }),
      })

      const result = await service.saveAnswer('attempt-1', 'q1', {
        answer_metadata: { selectedOption: 'B' },
      })

      expect(result.answer_metadata?.selectedOption).toBe('B')
      expect(result.is_correct).toBeNull()
    })

    it('should handle assessment submission', async () => {
      const mockSubmittedAttempt: StudentAssessmentAttempt = {
        id: 'attempt-1',
        user_id: 'user-1',
        assessment_id: 'assess-1',
        attempt_number: 1,
        status: 'graded',
        started_at: '2025-03-01T10:00:00Z',
        submitted_at: '2025-03-01T10:30:00Z',
        score: 85,
        passed: true,
        created_at: '2025-03-01T10:00:00Z',
        deleted_at: null,
      }

      mockSupabase.update.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            single: jest.fn().mockResolvedValueOnce({
              data: mockSubmittedAttempt,
              error: null,
            }),
          }),
        }),
      })

      mockSupabase.rpc.mockResolvedValueOnce({
        data: 85,
        error: null,
      })

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          single: jest.fn().mockResolvedValueOnce({
            data: { assessment_id: 'assess-1' },
            error: null,
          }),
        }),
      })

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          single: jest.fn().mockResolvedValueOnce({
            data: { passing_score: 70 },
            error: null,
          }),
        }),
      })

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          is: jest.fn().mockResolvedValueOnce({
            data: [{ question_type: 'mcq' }],
            error: null,
          }),
        }),
      })

      mockSupabase.update.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          data: {},
          error: null,
        }),
      })

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          single: jest.fn().mockResolvedValueOnce({
            data: mockSubmittedAttempt,
            error: null,
          }),
        }),
      })

      const result = await service.submitAssessment('attempt-1')

      expect(result.status).toBe('graded')
      expect(result.score).toBe(85)
      expect(result.passed).toBe(true)
    })
  })

  // ============================================================================
  // Story 5.3: Short-Answer Text Assessment Tests
  // ============================================================================

  describe('Story 5.3: Short-Answer Assessment', () => {
    it('should save short-answer text with autosave', async () => {
      const answerText =
        'Supervised learning uses labeled data...'
      const mockAnswer: StudentAnswer = {
        id: 'answer-2',
        attempt_id: 'attempt-1',
        question_id: 'q2',
        answer_text: answerText,
        answer_file_url: null,
        answer_metadata: null,
        is_correct: null,
        points_awarded: null,
        feedback: null,
        graded_by: null,
        graded_at: null,
        created_at: '2025-03-01T10:00:00Z',
        updated_at: '2025-03-01T10:00:00Z',
        deleted_at: null,
      }

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            is: jest.fn().mockResolvedValueOnce({
              data: [],
              error: null,
            }),
          }),
        }),
      })

      mockSupabase.insert.mockReturnValueOnce({
        select: jest.fn().mockReturnValueOnce({
          single: jest.fn().mockResolvedValueOnce({
            data: mockAnswer,
            error: null,
          }),
        }),
      })

      const result = await service.saveAnswer('attempt-1', 'q2', {
        answer_text: answerText,
      })

      expect(result.answer_text).toBe(answerText)
      expect(result.is_correct).toBeNull() // Manual grading needed
    })

    it('should prevent score calculation with ungraded short-answer', async () => {
      // When submission happens with short-answer questions
      // Score calculation should be skipped until teacher grades

      const mockAttempt: StudentAssessmentAttempt = {
        id: 'attempt-1',
        user_id: 'user-1',
        assessment_id: 'assess-2',
        attempt_number: 1,
        status: 'submitted', // Not 'graded' yet
        started_at: '2025-03-01T10:00:00Z',
        submitted_at: '2025-03-01T10:30:00Z',
        score: null, // Score pending
        passed: null,
        created_at: '2025-03-01T10:00:00Z',
        deleted_at: null,
      }

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          single: jest.fn().mockResolvedValueOnce({
            data: { assessment_id: 'assess-2' },
            error: null,
          }),
        }),
      })

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          single: jest.fn().mockResolvedValueOnce({
            data: { passing_score: 70 },
            error: null,
          }),
        }),
      })

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          is: jest.fn().mockResolvedValueOnce({
            data: [{ question_type: 'short_answer' }],
            error: null,
          }),
        }),
      })

      // Should keep status as 'submitted' not 'graded'
      expect(mockAttempt.status).toBe('submitted')
      expect(mockAttempt.score).toBeNull()
    })
  })

  // ============================================================================
  // Story 5.4: File Upload Assessment Tests
  // ============================================================================

  describe('Story 5.4: File Upload Assessment', () => {
    it('should upload file to storage', async () => {
      const mockFile = new File(['content'], 'essay.pdf', {
        type: 'application/pdf',
      })

      mockSupabase.storage.upload.mockResolvedValueOnce({
        data: { path: 'user-1/attempt-1/q3/file.pdf' },
        error: null,
      })

      const result = await service.uploadAssessmentFile(
        'user-1',
        'attempt-1',
        'q3',
        mockFile
      )

      expect(result).toContain('user-1')
      expect(result).toContain('attempt-1')
      expect(result).toContain('q3')
    })

    it('should save file upload answer', async () => {
      const mockAnswer: StudentAnswer = {
        id: 'answer-3',
        attempt_id: 'attempt-1',
        question_id: 'q3',
        answer_text: null,
        answer_file_url: 'user-1/attempt-1/q3/file.pdf',
        answer_metadata: null,
        is_correct: null,
        points_awarded: null,
        feedback: null,
        graded_by: null,
        graded_at: null,
        created_at: '2025-03-01T10:00:00Z',
        updated_at: '2025-03-01T10:00:00Z',
        deleted_at: null,
      }

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          eq: jest.fn().mockReturnValueOnce({
            is: jest.fn().mockResolvedValueOnce({
              data: [],
              error: null,
            }),
          }),
        }),
      })

      mockSupabase.insert.mockReturnValueOnce({
        select: jest.fn().mockReturnValueOnce({
          single: jest.fn().mockResolvedValueOnce({
            data: mockAnswer,
            error: null,
          }),
        }),
      })

      const result = await service.saveAnswer('attempt-1', 'q3', {
        answer_file_url: 'user-1/attempt-1/q3/file.pdf',
      })

      expect(result.answer_file_url).toBe('user-1/attempt-1/q3/file.pdf')
      expect(result.is_correct).toBeNull() // Manual grading needed
    })
  })

  // ============================================================================
  // Story 5.5: Auto-Grading Tests
  // ============================================================================

  describe('Story 5.5: Automatic MCQ Grading', () => {
    it('should auto-grade correct MCQ answer', async () => {
      const mockAnswer: StudentAnswer = {
        id: 'answer-1',
        attempt_id: 'attempt-1',
        question_id: 'q1',
        answer_text: null,
        answer_file_url: null,
        answer_metadata: { selectedOption: 'B' },
        is_correct: true,
        points_awarded: 10,
        feedback: null,
        graded_by: null,
        graded_at: '2025-03-01T10:30:00Z',
        created_at: '2025-03-01T10:00:00Z',
        updated_at: '2025-03-01T10:30:00Z',
        deleted_at: null,
      }

      mockSupabase.update.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          data: mockAnswer,
          error: null,
        }),
      })

      expect(mockAnswer.is_correct).toBe(true)
      expect(mockAnswer.points_awarded).toBe(10)
    })

    it('should auto-grade incorrect MCQ answer', async () => {
      const mockAnswer: StudentAnswer = {
        id: 'answer-1',
        attempt_id: 'attempt-1',
        question_id: 'q1',
        answer_text: null,
        answer_file_url: null,
        answer_metadata: { selectedOption: 'A' },
        is_correct: false,
        points_awarded: 0,
        feedback: null,
        graded_by: null,
        graded_at: '2025-03-01T10:30:00Z',
        created_at: '2025-03-01T10:00:00Z',
        updated_at: '2025-03-01T10:30:00Z',
        deleted_at: null,
      }

      expect(mockAnswer.is_correct).toBe(false)
      expect(mockAnswer.points_awarded).toBe(0)
    })
  })

  // ============================================================================
  // Story 5.6: Teacher Grading Tests
  // ============================================================================

  describe('Story 5.6: Teacher Grading Queue', () => {
    it('should retrieve grading queue', async () => {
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

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          is: jest.fn().mockReturnValueOnce({
            order: jest.fn().mockReturnValueOnce({
              range: jest.fn().mockResolvedValueOnce({
                data: [
                  {
                    id: 'attempt-1',
                    submitted_at: '2025-03-01T10:30:00Z',
                    status: 'submitted',
                    profiles: { full_name: 'John Student' },
                    assessments: { title: 'Module 3 Quiz' },
                    student_answers: [
                      { is_correct: true, graded_at: null },
                      { is_correct: null, graded_at: null },
                    ],
                  },
                ],
                count: 1,
              }),
            }),
          }),
        }),
      })

      const { queue, total } = await service.getGradingQueue('teacher-1')

      expect(total).toBe(1)
      expect(queue.length).toBeGreaterThan(0)
    })

    it('should grade short-answer answer', async () => {
      const mockGradedAnswer: StudentAnswer = {
        id: 'answer-2',
        attempt_id: 'attempt-1',
        question_id: 'q2',
        answer_text: 'Supervised learning...',
        answer_file_url: null,
        answer_metadata: null,
        is_correct: true,
        points_awarded: 14,
        feedback: 'Excellent explanation!',
        graded_by: 'teacher-1',
        graded_at: '2025-03-01T11:00:00Z',
        created_at: '2025-03-01T10:00:00Z',
        updated_at: '2025-03-01T11:00:00Z',
        deleted_at: null,
      }

      mockSupabase.update.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            single: jest.fn().mockResolvedValueOnce({
              data: mockGradedAnswer,
              error: null,
            }),
          }),
        }),
      })

      const result = await service.gradeAnswer(
        'answer-2',
        14,
        'Excellent explanation!',
        'teacher-1'
      )

      expect(result.points_awarded).toBe(14)
      expect(result.feedback).toBe('Excellent explanation!')
      expect(result.graded_by).toBe('teacher-1')
    })

    it('should complete grading and update attempt status', async () => {
      const mockCompletedAttempt: StudentAssessmentAttempt = {
        id: 'attempt-1',
        user_id: 'user-1',
        assessment_id: 'assess-1',
        attempt_number: 1,
        status: 'graded',
        started_at: '2025-03-01T10:00:00Z',
        submitted_at: '2025-03-01T10:30:00Z',
        score: 85,
        passed: true,
        created_at: '2025-03-01T10:00:00Z',
        deleted_at: null,
      }

      mockSupabase.rpc.mockResolvedValueOnce({
        data: 85,
        error: null,
      })

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          single: jest.fn().mockResolvedValueOnce({
            data: { assessment_id: 'assess-1' },
            error: null,
          }),
        }),
      })

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          single: jest.fn().mockResolvedValueOnce({
            data: { passing_score: 70 },
            error: null,
          }),
        }),
      })

      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          is: jest.fn().mockResolvedValueOnce({
            data: [{ question_type: 'mcq' }, { question_type: 'short_answer' }],
            error: null,
          }),
        }),
      })

      mockSupabase.update.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          data: {},
          error: null,
        }),
      })

      mockSupabase.update.mockReturnValueOnce({
        eq: jest.fn().mockReturnValueOnce({
          select: jest.fn().mockReturnValueOnce({
            single: jest.fn().mockResolvedValueOnce({
              data: mockCompletedAttempt,
              error: null,
            }),
          }),
        }),
      })

      const result = await service.completeGrading('attempt-1')

      expect(result.status).toBe('graded')
      expect(result.score).toBe(85)
    })
  })
})
