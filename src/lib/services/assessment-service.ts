/**
 * Assessment Service
 * Handles all assessment operations: MCQ, short-answer, file uploads, and auto-grading
 * Epic 5: Assessment System & Grading
 */

import { createClient } from '@supabase/supabase-js'
import {
  Assessment,
  Question,
  StudentAssessmentAttempt,
  StudentAnswer,
  QuestionMetadata,
  AnswerMetadata,
  AttemptStatus,
  GradingQueue,
} from '@/types/assessment'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export class AssessmentService {
  private supabase = createClient(supabaseUrl, supabaseAnonKey)

  // ============================================================================
  // Assessment Operations (Story 5.2, 5.3, 5.4)
  // ============================================================================

  /**
   * Get assessment by ID with all questions
   */
  async getAssessmentWithQuestions(
    assessmentId: string
  ): Promise<{ assessment: Assessment; questions: Question[] }> {
    try {
      const { data: assessment, error: assessmentError } = await this.supabase
        .from('assessments')
        .select('*')
        .eq('id', assessmentId)
        .eq('status', 'published')
        .is('deleted_at', null)
        .single()

      if (assessmentError) throw assessmentError

      const { data: questions, error: questionsError } = await this.supabase
        .from('questions')
        .select('*')
        .eq('assessment_id', assessmentId)
        .is('deleted_at', null)
        .order('sequence', { ascending: true })

      if (questionsError) throw questionsError

      return { assessment, questions: questions || [] }
    } catch (error) {
      console.error('Failed to get assessment:', error)
      throw error
    }
  }

  /**
   * Create a new assessment attempt (Story 5.2: "Start Assessment")
   */
  async createAttempt(
    userId: string,
    assessmentId: string
  ): Promise<StudentAssessmentAttempt> {
    try {
      // Check max attempts
      const { data: existingAttempts, error: countError } = await this.supabase
        .from('student_assessment_attempts')
        .select('attempt_number')
        .eq('user_id', userId)
        .eq('assessment_id', assessmentId)
        .is('deleted_at', null)
        .order('attempt_number', { ascending: false })
        .limit(1)

      if (countError) throw countError

      const nextAttemptNumber = existingAttempts?.[0]?.attempt_number
        ? existingAttempts[0].attempt_number + 1
        : 1

      const { data: assessment, error: assessmentError } = await this.supabase
        .from('assessments')
        .select('max_attempts')
        .eq('id', assessmentId)
        .single()

      if (assessmentError) throw assessmentError
      if (
        assessment?.max_attempts &&
        nextAttemptNumber > assessment.max_attempts
      ) {
        throw new Error('Maximum attempts exceeded')
      }

      // Create new attempt
      const { data: attempt, error: createError } = await this.supabase
        .from('student_assessment_attempts')
        .insert({
          user_id: userId,
          assessment_id: assessmentId,
          attempt_number: nextAttemptNumber,
          status: 'in_progress',
          started_at: new Date().toISOString(),
        })
        .select()
        .single()

      if (createError) throw createError
      return attempt
    } catch (error) {
      console.error('Failed to create attempt:', error)
      throw error
    }
  }

  // ============================================================================
  // Answer Saving (Story 5.2, 5.3, 5.4: Auto-save pattern)
  // ============================================================================

  /**
   * Save or update a student answer (upsert pattern for auto-save)
   */
  async saveAnswer(
    attemptId: string,
    questionId: string,
    answerData: {
      answer_text?: string | null
      answer_metadata?: AnswerMetadata | null
      answer_file_url?: string | null
    }
  ): Promise<StudentAnswer> {
    try {
      // Check if answer exists
      const { data: existingAnswers, error: existingError } = await this.supabase
        .from('student_answers')
        .select('id')
        .eq('attempt_id', attemptId)
        .eq('question_id', questionId)
        .is('deleted_at', null)

      if (existingError) throw existingError

      if (existingAnswers && existingAnswers.length > 0) {
        // Update existing answer
        const { data: updated, error: updateError } = await this.supabase
          .from('student_answers')
          .update({
            ...answerData,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingAnswers[0].id)
          .select()
          .single()

        if (updateError) throw updateError
        return updated
      } else {
        // Insert new answer
        const { data: created, error: createError } = await this.supabase
          .from('student_answers')
          .insert({
            attempt_id: attemptId,
            question_id: questionId,
            ...answerData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .select()
          .single()

        if (createError) throw createError
        return created
      }
    } catch (error) {
      console.error('Failed to save answer:', error)
      throw error
    }
  }

  /**
   * Get all answers for an attempt
   */
  async getAttemptAnswers(attemptId: string): Promise<StudentAnswer[]> {
    try {
      const { data, error } = await this.supabase
        .from('student_answers')
        .select('*')
        .eq('attempt_id', attemptId)
        .is('deleted_at', null)

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Failed to get attempt answers:', error)
      throw error
    }
  }

  // ============================================================================
  // Assessment Submission (Story 5.2, 5.3, 5.4)
  // ============================================================================

  /**
   * Submit assessment - triggers auto-grading for MCQ
   */
  async submitAssessment(attemptId: string): Promise<StudentAssessmentAttempt> {
    try {
      // Update attempt status to submitted
      const { data: attempt, error: updateError } = await this.supabase
        .from('student_assessment_attempts')
        .update({
          status: 'submitted',
          submitted_at: new Date().toISOString(),
        })
        .eq('id', attemptId)
        .select()
        .single()

      if (updateError) throw updateError

      // Auto-grade MCQ questions
      await this.autoGradeMCQQuestions(attemptId)

      // Calculate attempt score
      await this.calculateAndUpdateAttemptScore(attemptId)

      // Fetch updated attempt
      const { data: updatedAttempt, error: fetchError } = await this.supabase
        .from('student_assessment_attempts')
        .select('*')
        .eq('id', attemptId)
        .single()

      if (fetchError) throw fetchError
      return updatedAttempt
    } catch (error) {
      console.error('Failed to submit assessment:', error)
      throw error
    }
  }

  // ============================================================================
  // Auto-Grading (Story 5.5)
  // ============================================================================

  /**
   * Auto-grade all MCQ questions in an attempt
   */
  private async autoGradeMCQQuestions(attemptId: string): Promise<void> {
    try {
      // Get all answers for this attempt
      const { data: answers, error: answersError } = await this.supabase
        .from('student_answers')
        .select('*')
        .eq('attempt_id', attemptId)
        .is('deleted_at', null)

      if (answersError) throw answersError

      // Get all questions for the assessment
      const { data: attempt, error: attemptError } = await this.supabase
        .from('student_assessment_attempts')
        .select('assessment_id')
        .eq('id', attemptId)
        .single()

      if (attemptError) throw attemptError

      const { data: questions, error: questionsError } = await this.supabase
        .from('questions')
        .select('*')
        .eq('assessment_id', attempt.assessment_id)
        .is('deleted_at', null)

      if (questionsError) throw questionsError

      // Create a map of questions by ID for quick lookup
      const questionMap = new Map(questions?.map((q: any) => [q.id, q]) || [])

      // Grade each MCQ answer
      for (const answer of answers || []) {
        const question = questionMap.get(answer.question_id)
        if (question?.question_type === 'mcq') {
          await this.autoGradeMCQAnswer(answer.id, {
            answer_metadata: answer.answer_metadata,
            questions: question,
          })
        }
      }
    } catch (error) {
      console.error('Failed to auto-grade MCQ questions:', error)
      throw error
    }
  }

  /**
   * Auto-grade a single MCQ answer
   */
  private async autoGradeMCQAnswer(
    answerId: string,
    answerData: any
  ): Promise<void> {
    try {
      const selectedOption = answerData.answer_metadata?.selectedOption
      const correctAnswer =
        answerData.questions?.question_metadata?.correctAnswer
      const points = answerData.questions?.points || 0

      const isCorrect = selectedOption === correctAnswer
      const pointsAwarded = isCorrect ? points : 0

      const { error } = await this.supabase
        .from('student_answers')
        .update({
          is_correct: isCorrect,
          points_awarded: pointsAwarded,
          graded_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', answerId)

      if (error) throw error
    } catch (error) {
      console.error('Failed to auto-grade MCQ answer:', error)
      throw error
    }
  }

  /**
   * Calculate and update attempt score (uses SQL function)
   */
  private async calculateAndUpdateAttemptScore(
    attemptId: string
  ): Promise<void> {
    try {
      // Call PostgreSQL function to calculate score
      const { data, error } = await this.supabase.rpc(
        'calculate_attempt_score',
        { p_attempt_id: attemptId }
      )

      if (error) throw error

      const score = data || 0

      // Get assessment to check passing score
      const { data: attempt, error: attemptError } = await this.supabase
        .from('student_assessment_attempts')
        .select('assessment_id')
        .eq('id', attemptId)
        .single()

      if (attemptError) throw attemptError

      const { data: assessment, error: assessmentError } = await this.supabase
        .from('assessments')
        .select('passing_score')
        .eq('id', attempt.assessment_id)
        .single()

      if (assessmentError) throw assessmentError

      const passed = score >= (assessment?.passing_score || 0)

      // Check if assessment has only MCQ questions (no manual grading)
      const { data: questions, error: questionsError } = await this.supabase
        .from('questions')
        .select('question_type')
        .eq('assessment_id', attempt.assessment_id)
        .is('deleted_at', null)

      if (questionsError) throw questionsError

      const hasOnlyMCQ = questions?.every(
        (q: any) => q.question_type === 'mcq'
      )

      // Update attempt with score and status
      const { error: updateError } = await this.supabase
        .from('student_assessment_attempts')
        .update({
          score,
          passed,
          status: hasOnlyMCQ ? 'graded' : 'submitted',
          updated_at: new Date().toISOString(),
        })
        .eq('id', attemptId)

      if (updateError) throw updateError
    } catch (error) {
      console.error('Failed to calculate attempt score:', error)
      throw error
    }
  }

  // ============================================================================
  // Teacher Grading (Story 5.6)
  // ============================================================================

  /**
   * Get grading queue for a teacher
   */
  async getGradingQueue(
    teacherId: string,
    courseFilter?: string,
    statusFilter?: string,
    page = 1,
    limit = 20
  ): Promise<{ queue: GradingQueue[]; total: number }> {
    try {
      // Get all submitted attempts with related data
      const { data: attempts, error: attemptsError, count } = await this.supabase
        .from('student_assessment_attempts')
        .select(
          `
        id,
        submitted_at,
        status,
        assessment_id,
        user_id
      `,
          { count: 'exact' }
        )
        .eq('status', 'submitted')
        .is('deleted_at', null)
        .order('submitted_at', { ascending: true })
        .range((page - 1) * limit, page * limit - 1)

      if (attemptsError) throw attemptsError

      // Get related assessments and profiles
      const assessmentIds = [...new Set((attempts || []).map((a: any) => a.assessment_id))]
      const userIds = [...new Set((attempts || []).map((a: any) => a.user_id))]

      const { data: assessments } = await this.supabase
        .from('assessments')
        .select('id, title, module_id')
        .in('id', assessmentIds)

      const { data: profiles } = await this.supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', userIds)

      // Get answers for grading status
      const { data: answers } = await this.supabase
        .from('student_answers')
        .select('attempt_id, is_correct, graded_at')
        .in('attempt_id', (attempts || []).map((a: any) => a.id))
        .is('deleted_at', null)

      // Create maps
      const assessmentMap = new Map(assessments?.map((a: any) => [a.id, a]) || [])
      const profileMap = new Map(profiles?.map((p: any) => [p.id, p]) || [])
      const answersByAttempt = new Map<string, any[]>()
      for (const answer of answers || []) {
        if (!answersByAttempt.has(answer.attempt_id)) {
          answersByAttempt.set(answer.attempt_id, [])
        }
        answersByAttempt.get(answer.attempt_id)?.push(answer)
      }

      const queue: GradingQueue[] = (attempts || []).map((item: any) => {
        const attemptAnswers = answersByAttempt.get(item.id) || []
        return {
          attempt_id: item.id,
          student_name: profileMap.get(item.user_id)?.full_name || 'Unknown',
          student_age_group: 'N/A',
          student_dreyfus_stage: 'N/A',
          submitted_at: item.submitted_at,
          assessment_title: assessmentMap.get(item.assessment_id)?.title || 'Unknown',
          pending_count: attemptAnswers.filter((a: any) => !a.graded_at).length,
          total_count: attemptAnswers.length,
          graded_count: attemptAnswers.filter((a: any) => a.graded_at).length,
        }
      })

      return { queue, total: count || 0 }
    } catch (error) {
      console.error('Failed to get grading queue:', error)
      throw error
    }
  }

  /**
   * Grade a student answer
   */
  async gradeAnswer(
    answerId: string,
    pointsAwarded: number,
    feedback: string,
    gradedByUserId: string
  ): Promise<StudentAnswer> {
    try {
      const { data: answer, error } = await this.supabase
        .from('student_answers')
        .update({
          points_awarded: pointsAwarded,
          feedback,
          graded_by: gradedByUserId,
          graded_at: new Date().toISOString(),
          is_correct: pointsAwarded > 0,
          updated_at: new Date().toISOString(),
        })
        .eq('id', answerId)
        .select()
        .single()

      if (error) throw error
      return answer
    } catch (error) {
      console.error('Failed to grade answer:', error)
      throw error
    }
  }

  /**
   * Complete grading for an attempt
   */
  async completeGrading(attemptId: string): Promise<StudentAssessmentAttempt> {
    try {
      // Calculate final score
      await this.calculateAndUpdateAttemptScore(attemptId)

      // Update status to graded
      const { data: attempt, error } = await this.supabase
        .from('student_assessment_attempts')
        .update({
          status: 'graded',
          updated_at: new Date().toISOString(),
        })
        .eq('id', attemptId)
        .select()
        .single()

      if (error) throw error
      return attempt
    } catch (error) {
      console.error('Failed to complete grading:', error)
      throw error
    }
  }

  /**
   * Get ungraded answers for an attempt
   */
  async getUngradedAnswers(attemptId: string): Promise<StudentAnswer[]> {
    try {
      const { data, error } = await this.supabase
        .from('student_answers')
        .select('*')
        .eq('attempt_id', attemptId)
        .is('is_correct', null)
        .is('deleted_at', null)

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Failed to get ungraded answers:', error)
      throw error
    }
  }

  // ============================================================================
  // File Upload Operations (Story 5.4)
  // ============================================================================

  /**
   * Upload file to Supabase Storage for assessment submission
   */
  async uploadAssessmentFile(
    userId: string,
    attemptId: string,
    questionId: string,
    file: File
  ): Promise<string> {
    try {
      const bucket = 'assessment-submissions'
      const timestamp = Date.now()
      const path = `${userId}/${attemptId}/${questionId}/${timestamp}-${file.name}`

      const { data, error } = await this.supabase.storage
        .from(bucket)
        .upload(path, file, {
          cacheControl: '86400',
          upsert: true,
        })


      if (error) throw error
      return path
    } catch (error) {
      console.error('Failed to upload file:', error)
      throw error
    }
  }

  /**
   * Delete old file when new one is uploaded
   */
  async deleteAssessmentFile(filePath: string): Promise<void> {
    try {
      const bucket = 'assessment-submissions'
      const { error } = await this.supabase.storage
        .from(bucket)
        .remove([filePath])

      if (error) throw error
    } catch (error) {
      console.error('Failed to delete file:', error)
      throw error
    }
  }

  /**
   * Get signed URL for file access
   */
  async getFileUrl(filePath: string): Promise<string> {
    try {
      const bucket = 'assessment-submissions'
      const { data } = await this.supabase.storage
        .from(bucket)
        .createSignedUrl(filePath, 3600) // 1 hour expiry

      if (!data) throw new Error('Failed to create signed URL')
      return data.signedUrl
    } catch (error) {
      console.error('Failed to get file URL:', error)
      throw error
    }
  }

  // ============================================================================
  // Utility Methods
  // ============================================================================

  /**
   * Check if user can access assessment
   */
  async canAccessAssessment(
    userId: string,
    assessmentId: string
  ): Promise<boolean> {
    try {
      // Check if assessment is published
      const { data: assessment, error } = await this.supabase
        .from('assessments')
        .select('id')
        .eq('id', assessmentId)
        .eq('status', 'published')
        .is('deleted_at', null)
        .single()

      if (error) return false
      return !!assessment
    } catch {
      return false
    }
  }

  /**
   * Get attempt status
   */
  async getAttemptStatus(attemptId: string): Promise<AttemptStatus | null> {
    try {
      const { data, error } = await this.supabase
        .from('student_assessment_attempts')
        .select('status')
        .eq('id', attemptId)
        .single()

      if (error) return null
      return data?.status || null
    } catch {
      return null
    }
  }
}

// Export singleton instance
export const assessmentService = new AssessmentService()
