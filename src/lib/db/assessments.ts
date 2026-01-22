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
import { SupabaseClient } from '@supabase/supabase-js'

/**
 * Get assessment by ID (Student View)
 * Excludes sensitive data if needed, though mostly public for students enrolled
 */
export async function getAssessmentById(
    assessmentId: string,
    client: SupabaseClient = supabase
): Promise<{ data: Assessment | null; error: Error | null }> {
    try {
        const { data, error } = await client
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
    assessmentId: string,
    client: SupabaseClient = supabase
): Promise<{ data: Question[] | null; error: Error | null }> {
    try {
        const { data, error } = await client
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
    assessmentId: string,
    client: SupabaseClient = supabase
): Promise<{ data: StudentAssessmentAttempt | null; error: Error | null }> {
    try {
        // 1. Check for existing in-progress attempt
        const { data: existingAttempt } = await client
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
        const { count } = await client
            .from('student_assessment_attempts')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('assessment_id', assessmentId)
            .is('deleted_at', null)

        const attemptNumber = (count || 0) + 1

        // 3. Create new attempt
        const { data, error } = await client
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
    attemptId: string,
    client: SupabaseClient = supabase
): Promise<{ data: StudentAssessmentAttempt | null; error: Error | null }> {
    try {
        const { data, error } = await client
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
    attemptId: string,
    client: SupabaseClient = supabase
): Promise<{ data: StudentAnswer[] | null; error: Error | null }> {
    try {
        const { data, error } = await client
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
    },
    client: SupabaseClient = supabase
): Promise<{ data: StudentAnswer | null; error: Error | null }> {
    try {
        // Check if answer exists first to decide on insert vs update (though upsert should handle it if unique constraint matches)
        // DB has UNIQUE(attempt_id, question_id) missing in creation script?
        // Let's check schema provided in Step 31.
        // Schema Step 31 does NOT show a unique constraint on (attempt_id, question_id).
        // It says: UNIQUE (assessment_id, sequence) for questions.
        // It says: UNIQUE (user_id, assessment_id, attempt_number) for attempts.
        // It does NOT show unique for answers. We should probably implement logic to find existing answer first.

        const { data: existingAnswer } = await client
            .from('student_answers')
            .select('id')
            .eq('attempt_id', attemptId)
            .eq('question_id', questionId)
            .is('deleted_at', null)
            .single()

        let result
        if (existingAnswer) {
            result = await client
                .from('student_answers')
                .update({
                    ...answer,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', existingAnswer.id)
                .select()
                .single()
        } else {
            result = await client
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
    attemptId: string,
    client: SupabaseClient = supabase
): Promise<{ success: boolean; error: Error | null }> {
    try {
        const { error } = await client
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

/**
 * Get all assessments for a course
 */
/**
 * Get all assessments for a course
 * Fetch via modules since course_id might not exist on assessments table directly
 */
export async function getAssessmentsByCourseId(
    courseId: string,
    client: SupabaseClient = supabase
): Promise<{ data: Assessment[] | null; error: Error | null }> {
    try {
        // Alternative approach: Get module IDs first to avoid join issues
        const { data: modules, error: modulesError } = await client
            .from('modules')
            .select('id')
            .eq('course_id', courseId)
            .is('deleted_at', null)

        if (modulesError) throw modulesError

        if (!modules || modules.length === 0) {
            return { data: [], error: null }
        }

        const moduleIds = modules.map(m => m.id)

        const { data, error } = await client
            .from('assessments')
            .select('*')
            .in('module_id', moduleIds)
            .is('deleted_at', null)
            .order('title', { ascending: true })

        if (error) {
            return { data: null, error: new Error(error.message) }
        }

        return { data: data || [], error: null }
    } catch (err) {
        return {
            data: null,
            error: err instanceof Error ? err : new Error('Unknown error'),
        }
    }
}

// ============================================================================
// Admin Management (Story 5.2 extension)
// ============================================================================

/**
 * Create a new assessment
 */
export async function createAssessment(
    assessment: Omit<Assessment, 'id' | 'created_at' | 'updated_at' | 'deleted_at'>,
    client: SupabaseClient = supabase
): Promise<{ data: Assessment | null; error: Error | null }> {
    try {
        const { data, error } = await client
            .from('assessments')
            .insert({
                ...assessment,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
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
 * Update an assessment
 */
export async function updateAssessment(
    assessmentId: string,
    updates: Partial<Assessment>,
    client: SupabaseClient = supabase
): Promise<{ data: Assessment | null; error: Error | null }> {
    try {
        const { data, error } = await client
            .from('assessments')
            .update({
                ...updates,
                updated_at: new Date().toISOString()
            })
            .eq('id', assessmentId)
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
 * Delete (Soft Delete) an assessment
 */
export async function deleteAssessment(
    assessmentId: string,
    client: SupabaseClient = supabase
): Promise<{ success: boolean; error: Error | null }> {
    try {
        const { error } = await client
            .from('assessments')
            .update({
                deleted_at: new Date().toISOString(),
                status: 'archived'
            })
            .eq('id', assessmentId)

        if (error) {
            return { success: false, error: new Error(error.message) }
        }

        return { success: true, error: null }
    } catch (err) {
        return {
            success: false,
            error: err instanceof Error ? err : new Error('Unknown error'),
        }
    }
}

/**
 * Create a new question
 */
export async function createQuestion(
    question: Omit<Question, 'id' | 'created_at' | 'updated_at' | 'deleted_at'>,
    client: SupabaseClient = supabase
): Promise<{ data: Question | null; error: Error | null }> {
    try {
        const { data, error } = await client
            .from('questions')
            .insert({
                ...question,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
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
 * Update a question
 */
export async function updateQuestion(
    questionId: string,
    updates: Partial<Question>,
    client: SupabaseClient = supabase
): Promise<{ data: Question | null; error: Error | null }> {
    try {
        const { data, error } = await client
            .from('questions')
            .update({
                ...updates,
                updated_at: new Date().toISOString()
            })
            .eq('id', questionId)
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
 * Delete a question
 */
export async function deleteQuestion(
    questionId: string,
    client: SupabaseClient = supabase
): Promise<{ success: boolean; error: Error | null }> {
    try {
        const { error } = await client
            .from('questions')
            .update({
                deleted_at: new Date().toISOString()
            })
            .eq('id', questionId)

        if (error) {
            return { success: false, error: new Error(error.message) }
        }

        return { success: true, error: null }
    } catch (err) {
        return {
            success: false,
            error: err instanceof Error ? err : new Error('Unknown error'),
        }
    }
}

/**
 * Reorder questions
 */
export async function reorderQuestions(
    items: { id: string; sequence: number }[],
    client: SupabaseClient = supabase
): Promise<{ success: boolean; error: Error | null }> {
    try {
        // Update each item in parallel or sequentially
        for (const item of items) {
            const { error } = await client
                .from('questions')
                .update({ sequence: item.sequence })
                .eq('id', item.id)
            if (error) throw error
        }

        return { success: true, error: null }
    } catch (err) {
        return {
            success: false,
            error: err instanceof Error ? err : new Error('Unknown error'),
        }
    }
}

/**
 * Bulk create questions
 */
export async function createQuestionsBulk(
    questions: any[],
    client: SupabaseClient = supabase
): Promise<{ success: boolean; error: Error | null }> {
    try {
        const { error } = await client
            .from('questions')
            .insert(questions.map(q => ({
                ...q,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            })))

        if (error) {
            return { success: false, error: new Error(error.message) }
        }

        return { success: true, error: null }
    } catch (err) {
        return {
            success: false,
            error: err instanceof Error ? err : new Error('Unknown error'),
        }
    }
}
