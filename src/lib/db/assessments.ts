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
    } catch (err: any) {
        console.error('getAssessmentsByCourseId error:', err)
        return {
            data: null,
            error: err instanceof Error ? err : new Error(JSON.stringify(err) || 'Unknown error'),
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
 * Get ARCHIVED assessments for a course
 */
export async function getArchivedAssessmentsByCourseId(
    courseId: string,
    client: SupabaseClient = supabase
): Promise<{ data: Assessment[] | null; error: Error | null }> {
    try {
        // Get module IDs
        const { data: modules, error: modulesError } = await client
            .from('modules')
            .select('id')
            .eq('course_id', courseId)
            // We want modules even if they are deleted? 
            // Probably not, if the module is deleted, the assessment is effectively gone too.
            // But let's assume we only want archived assessments from ACTIVE modules for now.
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
            .not('deleted_at', 'is', null) // Fetch deleted ones
            .order('deleted_at', { ascending: false })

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

/**
 * Restore a soft-deleted assessment
 */
export async function restoreAssessment(
    assessmentId: string,
    client: SupabaseClient = supabase
): Promise<{ success: boolean; error: Error | null }> {
    try {
        const { error } = await client
            .from('assessments')
            .update({
                deleted_at: null,
                status: 'published' // Restore as published for immediate visibility
            })
            .eq('id', assessmentId)

        if (error) {
            return { success: false, error: new Error(error.message) }
        }

        // Also restore associated questions
        await client
            .from('questions')
            .update({ deleted_at: null })
            .eq('assessment_id', assessmentId)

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

/**
 * Get assessments by IDs (ignoring soft delete)
 * Used to fetch specific archived assessments for student history
 */
export async function getAssessmentsByIds(
    assessmentIds: string[],
    client: SupabaseClient = supabase
): Promise<{ data: Assessment[] | null; error: Error | null }> {
    try {
        if (!assessmentIds || assessmentIds.length === 0) {
            return { data: [], error: null }
        }

        const { data, error } = await client
            .from('assessments')
            .select('*')
            .in('id', assessmentIds)
        // No filter on deleted_at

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

/**
 * Get full assessment data for export (CSV)
 * Returns questions, attempts, and answers in a structured format
 */
export async function getAssessmentExportData(
    assessmentId: string,
    client: SupabaseClient = supabase
): Promise<{
    data: {
        assessment: Assessment;
        questions: Question[];
        attempts: (StudentAssessmentAttempt & {
            user: { email: string; full_name: string; raw_user_meta_data: any } | null;
            answers: (StudentAnswer & { question_id: string })[];
        })[];
    } | null;
    error: Error | null
}> {
    try {
        // 1. Get Assessment Details
        const { data: assessment, error: assessmentError } = await client
            .from('assessments')
            .select('*')
            .eq('id', assessmentId)
            .single()

        if (assessmentError) throw new Error(`Assessment not found: ${assessmentError.message}`)

        // 2. Get Questions (Ordered)
        const { data: questions, error: questionsError } = await client
            .from('questions')
            .select('*')
            .eq('assessment_id', assessmentId)
            .is('deleted_at', null)
            .order('sequence', { ascending: true })

        if (questionsError) throw new Error(`Questions not found: ${questionsError.message}`)

        // 3. Get Attempts with Answers and User Profile
        // Note: Joining with 'auth.users' is not directly possible via client without admin privileges or view.
        // We will assume 'profiles' table exists or we fetch users separately if using auth.
        // CHECK: The project seems to use specific profile handling.
        // Let's use a standard join on attempts first.

        const { data: attempts, error: attemptsError } = await client
            .from('student_assessment_attempts')
            .select(`
                *,
                answers:student_answers(*)
            `)
            .eq('assessment_id', assessmentId)
            // .is('deleted_at', null) // Include deleted attempts? Maybe not.
            .order('submitted_at', { ascending: false })

        if (attemptsError) throw new Error(`Attempts not found: ${attemptsError.message}`)

        // 4. Fetch User Metadata (Since we can't join auth.users easily)
        // We'll collect user IDs and fetch profiles if a profile table exists, 
        // OR we might depend on the caller (Server Action) to enrich this if it has admin access to auth.admin.listUsers()
        // BUT `client` passed here might be admin client.
        // Let's try to fetch profiles if 'profiles' table exists.
        // Checking codebase for 'profiles' usage...
        // ... Assuming 'profiles' table exists based on previous conversations/knowledge.

        const userIds = attempts.map(a => a.user_id)

        // We'll return the raw user_id and let the Server Action enrich it with better user details if possible.
        // HOWEVER, to be self-contained, let's try fetching from public.profiles if available.
        // Inspecting 'src/lib/db/teacher.ts' or others might reveal profiles pattern.
        // For now, let's return the data we have and let the Server Action handle the User enrichment 
        // because accessing auth.users requires Service Role which the Server Action will have.

        // We will structure the return to math the promise signature, but user will be null for now
        // and filled by the Server Action.

        const enrichedAttempts = attempts.map(attempt => ({
            ...attempt,
            user: null, // To be filled by Server Action
            answers: attempt.answers || []
        }))

        return {
            data: {
                assessment,
                questions: questions || [],
                attempts: enrichedAttempts
            },
            error: null
        }

    } catch (err) {
        return {
            data: null,
            error: err instanceof Error ? err : new Error('Unknown error'),
        }
    }
}

/**
 * Check if a user has passed all assessments for a course
 */
export async function checkCourseAssessmentsPassed(
    courseId: string,
    userId: string,
    client: SupabaseClient = supabase
): Promise<{ passedAll: boolean; totalAssessments: number; passedCount: number; error?: Error }> {
    try {
        // 1. Get all assessments for the course
        const { data: allAssessments, error: assessmentsError } = await getAssessmentsByCourseId(courseId, client)

        if (assessmentsError) throw assessmentsError

        // Filter only published ones (Story 5.2 requirement: draft assessments aren't visible/required)
        const assessments = allAssessments?.filter(a => a.status === 'published') || []

        if (assessments.length === 0) {
            const totalInCourse = allAssessments?.length || 0
            if (totalInCourse > 0) {
                console.warn(`checkCourseAssessmentsPassed: Course ${courseId} has ${totalInCourse} assessments but 0 are published.`)
            }
            return { passedAll: true, totalAssessments: 0, passedCount: 0 }
        }

        const assessmentIds = assessments.map(a => a.id)

        // 2. Get all passed attempts for these assessments by this user
        const { data: passedAttempts, error: attemptsError } = await client
            .from('student_assessment_attempts')
            .select('assessment_id')
            .eq('user_id', userId)
            .eq('passed', true)
            .in('assessment_id', assessmentIds)
            .is('deleted_at', null)

        if (attemptsError) throw attemptsError

        // Count unique assessments passed
        const uniquePassedIds = new Set(passedAttempts?.map(a => a.assessment_id) || [])
        const passedCount = uniquePassedIds.size
        const totalAssessments = assessments.length

        return {
            passedAll: passedCount === totalAssessments,
            totalAssessments,
            passedCount
        }
    } catch (err: any) {
        console.error('checkCourseAssessmentsPassed error:', err)
        return {
            passedAll: false,
            totalAssessments: 0,
            passedCount: 0,
            error: err instanceof Error ? err : new Error(JSON.stringify(err) || 'Unknown error')
        }
    }
}
