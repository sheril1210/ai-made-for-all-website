/**
 * Assessment System Types
 * Epic 5: Assessment System & Grading
 */

export type AssessmentType = 'mcq' | 'short_answer' | 'file_upload' | 'mixed'
export type QuestionType = 'mcq' | 'short_answer' | 'file_upload'
export type AssessmentStatus = 'draft' | 'published' | 'archived'
export type AttemptStatus = 'in_progress' | 'submitted' | 'graded'

// ============================================================================
// Assessment & Questions (Stories 5.1, 5.2, 5.3, 5.4)
// ============================================================================

export interface Assessment {
  id: string
  module_id: string
  course_id?: string // Made optional as it's not in the DB table directly
  title: string
  description: string | null
  assessment_type: AssessmentType
  passing_score: number
  max_attempts: number | null // NULL = unlimited
  time_limit_minutes: number | null
  status: AssessmentStatus
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface Question {
  id: string
  assessment_id: string
  sequence: number
  question_type: QuestionType
  question_text: string
  question_metadata: QuestionMetadata | null
  points: number
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface QuestionMetadata {
  options?: string[] // MCQ options
  correctAnswer?: string // MCQ correct option (A, B, C, D)
  hint?: string
  explanation?: string
  allowed_types?: string[] // File upload allowed MIME types
  max_size?: number // Max file size in bytes
  grading_type?: 'manual' | 'auto' // Grading strategy
  previousWrongOption?: string // Story 5.8: track previous wrong answer for hints
  previousWrongOptions?: string[] // Story 5.8: track all previous wrong answers
}

// ============================================================================
// Student Attempts & Answers (Stories 5.5, 5.6, 5.7, 5.8)
// ============================================================================

export interface StudentAssessmentAttempt {
  id: string
  user_id: string
  assessment_id: string
  attempt_number: number
  status: AttemptStatus
  started_at: string
  submitted_at: string | null
  score: number | null
  passed: boolean | null
  created_at: string
  deleted_at: string | null
}

export interface StudentAnswer {
  id: string
  attempt_id: string
  question_id: string
  answer_text: string | null
  answer_file_url: string | null
  answer_metadata: AnswerMetadata | null
  is_correct: boolean | null
  points_awarded: number | null
  feedback: string | null
  graded_by: string | null
  graded_at: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface AnswerMetadata {
  selectedOption?: string // MCQ: A, B, C, D
  previousWrongOptions?: string[] // Story 5.8: hints based on wrong answers
}

// ============================================================================
// Assessment Results (Story 5.7)
// ============================================================================

export interface AssessmentResult {
  attempt: StudentAssessmentAttempt
  assessment: Assessment
  questions: QuestionWithAnswers[]
  totalPoints: number
  passingScore: number
  isPartiallyGraded: boolean
  attemptsRemaining: number | null
}

export interface QuestionWithAnswers {
  question: Question
  answer: StudentAnswer
  correctnessIndicator: 'correct' | 'incorrect' | 'partial'
  correctAnswer?: string // For MCQ only
}

// ============================================================================
// Teacher Grading & Bulk Operations (Story 5.9)
// ============================================================================

export interface TeacherFeedbackTemplate {
  id: string
  teacher_id: string
  template_name: string
  template_text: string
  created_at: string
  deleted_at: string | null
}

export interface GradingQueue {
  attempt_id: string
  student_name: string
  student_age_group: string // "10-13", "14-17", "18-22"
  student_dreyfus_stage: string // "beginner", "intermediate", etc.
  submitted_at: string
  assessment_title: string
  pending_count: number
  total_count: number
  graded_count: number
}

export interface GradingCompleteSummary {
  totalStudentsGraded: number
  averageScore: number
  passRate: number
  scoreDistribution: ScoreDistribution[]
}

export interface ScoreDistribution {
  range: string // "90-100%", "80-89%", etc.
  count: number
  percentage: number
}

// ============================================================================
// Assessment Analytics (Story 5.11)
// ============================================================================

export interface AssessmentAnalytics {
  overallPerformance: OverallPerformance
  assessmentBreakdown: AssessmentBreakdownItem[]
  studentPerformance: StudentPerformanceItem[]
}

export interface OverallPerformance {
  averageScoreOverTime: TimeSeriesData[]
  passRate: number
  gradedCount: number
  pendingCount: number
  recentAssessments: RecentAssessmentItem[]
}

export interface TimeSeriesData {
  label: string // Week1, Week2, etc.
  value: number // percentage
}

export interface AssessmentBreakdownItem {
  assessment_id: string
  title: string
  averageScore: number
  passRate: number
  attemptCount: number
}

export interface QuestionAnalytics {
  question_id: string
  questionText: string
  questionType: QuestionType
  points: number
  averageScore: number
  successRate: number // percentage of students scoring >70%
  commonWrongAnswers?: string[] // for MCQ
  commonIssues?: string
}

export interface StudentPerformanceItem {
  user_id: string
  student_name: string
  averageScore: number
  assessmentsCompleted: number
  failedAttempts: number
}

export interface StrugglingStudent extends StudentPerformanceItem {
  lastAttemptScore?: number;
  recommendedActions?: string[];
}

export interface RecentAssessmentItem {
  id: string
  title: string
  averageScore: number
  passRate: number
  studentCount: number
  submittedAt: string
}

// ============================================================================
// Notification Types (Story 5.10)
// ============================================================================

export interface AssessmentNotification {
  user_id: string
  type: 'assessment_graded'
  title: string
  message: string
  link: string
  read: boolean
}

// ============================================================================
// Form Inputs & Validations
// ============================================================================

export interface CreateAssessmentInput {
  module_id: string
  title: string
  description?: string
  assessment_type: AssessmentType
  passing_score: number
  max_attempts?: number
  time_limit_minutes?: number
  status?: AssessmentStatus
}

export interface UpdateAssessmentInput extends Partial<CreateAssessmentInput> {
  id: string
}

export interface CreateQuestionInput {
  assessment_id: string
  sequence: number
  question_type: QuestionType
  question_text: string
  question_metadata?: QuestionMetadata
  points: number
}

export interface CreateAttemptInput {
  assessment_id: string
}

export interface SaveAnswerInput {
  attempt_id: string
  question_id: string
  answer_text?: string
  answer_file?: File
  answer_metadata?: AnswerMetadata
}

export interface GradeAnswerInput {
  answer_id: string
  points_awarded: number
  feedback: string
  saveAsTemplate?: boolean
  templateName?: string
}

export interface AssessmentValidationResult {
  valid: boolean
  errors: {
    title?: string
    description?: string
    passing_score?: string
    max_attempts?: string
    questions?: string
  }
}
