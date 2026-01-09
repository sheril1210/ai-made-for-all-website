/**
 * Database operations for Assessment System
 * Epic 5: Assessment System & Grading
 * Story 5.2: MCQ Assessment Interface
 */

import { supabase } from '@/lib/supabase/client'
import {
    Assessment,
    Question,
    StudentAssessmentAttempt,
    StudentAnswer,
    AttemptStatus,
} from '@/types/assessment'

/**
 * Get assessment by ID (Student View)
 * Excludes sensitive data if needed, though mostly public for students enrolled
 */
export async function getAssessmentById(
    assessmentId: string
): Promise<{ data: Assessment | null; error: Error | null }> {
    try {
        const { data, error } = await supabase
            .from('assessments')
            .select('*')
            .eq('id', assessmentId)
            .single()

        if (error) {
            return { data: null, error: new Error(error.message) }
        }

        return { data, error: null }
    } catch (err) {
        return {
            data: null,
            error: err instanceof Error ? err : new Error('Unknown error'),
        }
    }
}

/**
 * Get assessment questions (Student View)
 * CRITICAL: Must exclude correct answers and hints from metadata
 */
export async function getAssessmentQuestions(
    assessmentId: string
): Promise<{ data: Question[] | null; error: Error | null }> {
    try {
        const { data, error } = await supabase
            .from('questions')
            .select('*')
            .eq('assessment_id', assessmentId)
            .is('deleted_at', null)
            .order('sequence', { ascending: true })

        if (error) {
            return { data: null, error: new Error(error.message) }
        }

        // Sanitize questions for student view
        const sanitizedQuestions = data.map((q) => {
            const metadata = q.question_metadata as any
            if (metadata) {
                // Remove correct answer and internal notes
                const { correctAnswer, explanation, ...publicMetadata } = metadata
                return {
                    ...q,
                    question_metadata: publicMetadata,
                }
            }
            return q
        })

        return { data: sanitizedQuestions, error: null }
    } catch (err) {
        return {
            data: null,
            error: err instanceof Error ? err : new Error('Unknown error'),
        }
    }
}

/**
 * Create a new assessment attempt
 * Only if no in-progress attempt exists (or as configured)
 */
export async function createAssessmentAttempt(
    userId: string,
    assessmentId: string
): Promise<{ data: StudentAssessmentAttempt | null; error: Error | null }> {
    try {
        // 1. Check for existing in-progress attempt
        const { data: existingAttempt } = await supabase
            .from('student_assessment_attempts')
            .select('*')
            .eq('user_id', userId)
            .eq('assessment_id', assessmentId)
            .eq('status', 'in_progress')
            .is('deleted_at', null)
            .single()

        if (existingAttempt) {
            return { data: existingAttempt, error: null }
        }

        // 2. Get next attempt number
        const { count } = await supabase
            .from('student_assessment_attempts')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('assessment_id', assessmentId)
            .is('deleted_at', null)

        const attemptNumber = (count || 0) + 1

        // 3. Create new attempt
        const { data, error } = await supabase
            .from('student_assessment_attempts')
            .insert({
                user_id: userId,
                assessment_id: assessmentId,
                attempt_number: attemptNumber,
                status: 'in_progress',
                started_at: new Date().toISOString(),
            })
            .select()
            .single()

        if (error) {
            return { data: null, error: new Error(error.message) }
        }

        return { data, error: null }
    } catch (err) {
        return {
            data: null,
            error: err instanceof Error ? err : new Error('Unknown error'),
        }
    }
}

/**
 * Get assessment attempt details
 */
export async function getAssessmentAttempt(
    attemptId: string
): Promise<{ data: StudentAssessmentAttempt | null; error: Error | null }> {
    try {
        const { data, error } = await supabase
            .from('student_assessment_attempts')
            .select('*')
            .eq('id', attemptId)
            .single()

        if (error) {
            return { data: null, error: new Error(error.message) }
        }

        return { data, error: null }
    } catch (err) {
        return {
            data: null,
            error: err instanceof Error ? err : new Error('Unknown error'),
        }
    }
}

/**
 * Get student answers for an attempt
 */
export async function getStudentAnswers(
    attemptId: string
): Promise<{ data: StudentAnswer[] | null; error: Error | null }> {
    try {
        const { data, error } = await supabase
            .from('student_answers')
            .select('*')
            .eq('attempt_id', attemptId)
            .is('deleted_at', null)

        if (error) {
            return { data: null, error: new Error(error.message) }
        }

        return { data, error: null }
    } catch (err) {
        return {
            data: null,
            error: err instanceof Error ? err : new Error('Unknown error'),
        }
    }
}

/**
 * Upsert student answer (Auto-save)
 */
export async function upsertStudentAnswer(
    attemptId: string,
    questionId: string,
    answer: {
        answer_text?: string
        answer_metadata?: any
    }
): Promise<{ data: StudentAnswer | null; error: Error | null }> {
    try {
        // Check if answer exists first to decide on insert vs update (though upsert should handle it if unique constraint matches)
        // DB has UNIQUE(attempt_id, question_id) missing in creation script?
        // Let's check schema provided in Step 31.
        // Schema Step 31 does NOT show a unique constraint on (attempt_id, question_id).
        // It says: UNIQUE (assessment_id, sequence) for questions.
        // It says: UNIQUE (user_id, assessment_id, attempt_number) for attempts.
        // It does NOT show unique for answers. We should probably implement logic to find existing answer first.

        const { data: existingAnswer } = await supabase
            .from('student_answers')
            .select('id')
            .eq('attempt_id', attemptId)
            .eq('question_id', questionId)
            .is('deleted_at', null)
            .single()

        let result
        if (existingAnswer) {
            result = await supabase
                .from('student_answers')
                .update({
                    ...answer,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', existingAnswer.id)
                .select()
                .single()
        } else {
            result = await supabase
                .from('student_answers')
                .insert({
                    attempt_id: attemptId,
                    question_id: questionId,
                    ...answer,
                })
                .select()
                .single()
        }

        if (result.error) {
            return { data: null, error: new Error(result.error.message) }
        }

        return { data: result.data, error: null }
    } catch (err) {
        return {
            data: null,
            error: err instanceof Error ? err : new Error('Unknown error'),
        }
    }
}

/**
 * Submit assessment attempt
 * Marks status as submitted, sets submitted_at
 */
export async function submitAssessmentAttempt(
    attemptId: string
): Promise<{ success: boolean; error: Error | null }> {
    try {
        const { error } = await supabase
            .from('student_assessment_attempts')
            .update({
                status: 'submitted',
                submitted_at: new Date().toISOString(),
            })
            .eq('id', attemptId)

        if (error) {
            return { success: false, error: new Error(error.message) }
        }

        // Trigger auto-grading function if it exists as database function or handle in server action.
        // Story says "MCQ questions are auto-graded" and "calculate_attempt_score() function computes total score".
        // We will call the database function `calculate_attempt_score` in the server action or here.
        // Better to handle the full flow in server action for transactional feel, 
        // but the calculate_attempt_score is a DB function.

        return { success: true, error: null }
    } catch (err) {
        return {
            success: false,
            error: err instanceof Error ? err : new Error('Unknown error'),
        }
    }
}
