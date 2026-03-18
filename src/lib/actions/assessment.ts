'use server'

import { createClient, createSessionClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { notifyRelevantTeachersOfSubmission } from '@/lib/services/notificationService'
// import {
//     createAssessmentAttempt,
//     upsertStudentAnswer,
//     submitAssessmentAttempt
// } from '@/lib/db/assessments'
import { Assessment, StudentAssessmentAttempt, StudentAnswer } from '@/types/assessment'

/**
 * Start an assessment attempt
 */
export async function startAssessmentAction(
    courseId: string,
    assessmentId: string
): Promise<{ success: boolean; attemptId?: string; error?: string }> {
    try {
        const supabase = createSessionClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return { success: false, error: 'Unauthorized' }
        }

        // 1. Check for existing in-progress attempt
        const { data: existingAttempt } = await supabase
            .from('student_assessment_attempts')
            .select('*')
            .eq('user_id', user.id)
            .eq('assessment_id', assessmentId)
            .eq('status', 'in_progress')
            .is('deleted_at', null)
            .single()

        if (existingAttempt) {
            revalidatePath(`/courses/${courseId}/assessments/${assessmentId}`)
            return { success: true, attemptId: existingAttempt.id }
        }

        // 1.5. Check if module is completed
        // Fetch assessment to get module_id
        const { data: assessmentData, error: assessmentFetchError } = await supabase
            .from('assessments')
            .select('module_id')
            .eq('id', assessmentId)
            .single()

        if (assessmentFetchError || !assessmentData) {
            return { success: false, error: 'Assessment not found' }
        }

        const { data: moduleProgress, error: progressError } = await supabase
            .from('module_progress')
            .select('status, progress_percentage')
            .eq('user_id', user.id)
            .eq('module_id', assessmentData.module_id)
            .single()

        // Allow start if status is 'completed' OR progress >= 90%
        // If no progress record found, it's definitely not completed
        const isModuleCompleted = moduleProgress && (moduleProgress.status === 'completed' || (moduleProgress.progress_percentage || 0) >= 90)

        if (!isModuleCompleted) {
            return { success: false, error: 'You must complete the module before starting the assessment.' }
        }

        // 2. Get next attempt number
        const { count } = await supabase
            .from('student_assessment_attempts')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', user.id)
            .eq('assessment_id', assessmentId)
            .is('deleted_at', null)

        const attemptNumber = (count || 0) + 1

        // 2.5 Check max attempts
        // Fetch assessment max_attempts if not already fetched (we fetched only module_id earlier)
        // Optimization: Fetch max_attempts in the first query if possible, but we did a separate query for module_id.
        // Let's reuse the earlier query or fetch here. The earlier query was just for module_id.
        // We can just fetch max_attempts now.
        const { data: assessmentDetails, error: detailsError } = await supabase
            .from('assessments')
            .select('max_attempts')
            .eq('id', assessmentId)
            .single()

        if (detailsError) {
            console.error('Error fetching assessment details:', detailsError)
            return { success: false, error: 'Failed to access assessment configuration' }
        }

        if (assessmentDetails?.max_attempts && attemptNumber > assessmentDetails.max_attempts) {
            return { success: false, error: 'Maximum attempts reached for this assessment.' }
        }

        // 3. Create new attempt
        const { data: attempt, error } = await supabase
            .from('student_assessment_attempts')
            .insert({
                user_id: user.id,
                assessment_id: assessmentId,
                attempt_number: attemptNumber,
                status: 'in_progress',
                started_at: new Date().toISOString(),
            })
            .select()
            .single()

        if (error) {
            console.error('Error starting assessment:', error)
            return { success: false, error: 'Failed to start assessment' }
        }

        if (!attempt) {
            return { success: false, error: 'Failed to create attempt record' }
        }

        revalidatePath(`/courses/${courseId}/assessments/${assessmentId}`)
        return { success: true, attemptId: attempt.id }
    } catch (error: any) {
        console.error('Unexpected error in startAssessmentAction:', error)
        return { success: false, error: error.message || 'An unexpected error occurred' }
    }
}

/**
 * Save a student answer (Auto-save)
 */
export async function saveAnswerAction(
    attemptId: string,
    questionId: string,
    answerData: {
        answer_text?: string
        answer_metadata?: any
    }
): Promise<{ success: boolean; error?: string }> {
    try {
        const supabase = createSessionClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return { success: false, error: 'Unauthorized' }
        }

        // Use helper with authenticated client
        // Helper handles upsert logic
        // const { error } = await upsertStudentAnswer(attemptId, questionId, answerData, supabase)

        // Use atomic upsert to prevent race conditions
        const { error } = await supabase
            .from('student_answers')
            .upsert({
                attempt_id: attemptId,
                question_id: questionId,
                ...answerData,
                updated_at: new Date().toISOString(),
            }, {
                onConflict: 'attempt_id,question_id'
            })
            .select()
            .single()

        if (error) {
            console.error('Error saving answer:', error)
            return { success: false, error: 'Failed to save answer' }
        }

        return { success: true }
    } catch (error: any) {
        console.error('Unexpected error in saveAnswerAction:', error)
        return { success: false, error: error.message || 'An unexpected error occurred' }
    }
}

/**
 * Submit assessment
 */
export async function submitAssessmentAction(
    courseId: string,
    assessmentId: string,
    attemptId: string
): Promise<{
    success: boolean;
    error?: string;
    grading?: {
        requiresManualGrading: boolean;
        score: number | null;
        passed: boolean | null;
    }
}> {
    try {
        const supabase = createSessionClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return { success: false, error: 'Unauthorized' }
        }

        // 1. Fetch Assessment Passing Score
        const { data: assessment, error: assessmentError } = await supabase
            .from('assessments')
            .select('passing_score')
            .eq('id', assessmentId)
            .single()

        if (assessmentError || !assessment) {
            console.error('Error fetching assessment details:', assessmentError)
            return { success: false, error: 'Failed to fetch assessment details' }
        }

        // 2. Fetch All Questions with Correct Answers (Server-Side Only)
        // Note: For extra security, we use our authenticated client which has proper RLS access
        const { data: questions, error: questionsError } = await supabase
            .from('questions')
            .select('id, points, question_metadata, question_type') // Added question_type
            .eq('assessment_id', assessmentId)
            .is('deleted_at', null)

        if (questionsError || !questions) {
            console.error('Error fetching questions for grading:', questionsError)
            return { success: false, error: 'Failed to fetch questions for grading' }
        }

        // 3. Fetch Student Answers
        const { data: studentAnswers, error: answersError } = await supabase
            .from('student_answers')
            .select('*')
            .eq('attempt_id', attemptId)
            .is('deleted_at', null)

        if (answersError) {
            console.error('Error fetching student answers:', answersError)
            return { success: false, error: 'Failed to fetch your answers' }
        }

        // 4. Grading Logic
        let totalPointsAwarded = 0
        let totalPossiblePoints = 0
        let requiresManualGrading = false
        const gradedAnswersUpdates = []

        // Calculate total possible points first to handle percentage correctly
        for (const question of questions) {
            totalPossiblePoints += question.points

            // Check if question requires manual grading
            if (question.question_type === 'short_answer' || question.question_type === 'file_upload') {
                requiresManualGrading = true
            }
        }

        for (const question of questions) {
            // Skip manual grading questions for auto-grading logic, but we already counted their points
            if (question.question_type === 'short_answer' || question.question_type === 'file_upload') {
                continue
            }

            const studentAnswer = studentAnswers?.find(a => a.question_id === question.id)
            let pointsAwarded = 0
            let isCorrect = false

            if (studentAnswer) {
                const metadata = question.question_metadata as any
                // Ensure we handle case sensitivity if needed, but usually 'A' === 'A'
                const correctAnswer = metadata?.correctAnswer
                const selectedOption = studentAnswer.answer_metadata?.selectedOption || studentAnswer.answer_metadata

                if (correctAnswer && selectedOption === correctAnswer) {
                    isCorrect = true
                    pointsAwarded = question.points
                }

                gradedAnswersUpdates.push({
                    id: studentAnswer.id,
                    is_correct: isCorrect,
                    points_awarded: pointsAwarded,
                    graded_at: new Date().toISOString()
                })
            }
            // Unanswered questions get 0 points
            totalPointsAwarded += pointsAwarded
        }

        // 5. Update Answers (Only auto-gradable ones)
        if (gradedAnswersUpdates.length > 0) {
            await Promise.all(gradedAnswersUpdates.map(update =>
                supabase
                    .from('student_answers')
                    .update({
                        is_correct: update.is_correct,
                        points_awarded: update.points_awarded,
                        graded_at: update.graded_at
                    })
                    .eq('id', update.id)
            ))
        }

        // 6. Update Attempt
        // Calculate Percentage Score
        // Avoid divide by zero if totalPossiblePoints is 0 (unlikely for a real assessment)
        const finalScore = totalPossiblePoints > 0
            ? Math.round((totalPointsAwarded / totalPossiblePoints) * 100)
            : 0

        const passingScore = assessment.passing_score

        // Logic for Mixed Assessments (Story 5.5 AC): 
        // If mixed, Status = 'submitted', Score = Partial Score, Passed = NULL
        // If pure MCQ, Status = 'graded', Score = Final Score, Passed = Calculated

        const finalStatus = requiresManualGrading ? 'submitted' : 'graded'
        const passed = requiresManualGrading ? null : (finalScore >= passingScore)

        const { error: submitError } = await supabase
            .from('student_assessment_attempts')
            .update({
                status: finalStatus,
                submitted_at: new Date().toISOString(),
                score: finalScore,
                passed: passed
            })
            .eq('id', attemptId)

        if (submitError) {
            console.error('Error submitting attempt:', submitError)
            return { success: false, error: 'Failed to submit assessment' }
        }

        // Notify Teacher if manual grading is required
        if (requiresManualGrading) {
            // Fetch assessment title
            const { data: assessmentMeta } = await supabase
                .from('assessments')
                .select('title')
                .eq('id', assessmentId)
                .single()

            await notifyRelevantTeachersOfSubmission(
                user.id,
                courseId,
                assessmentMeta?.title || 'An assessment'
            )
        }

        if (passed) {
            // Story 6.4: Check if this was the final requirement for a certificate
            // Use the shared sync logic to update progress, enrollment and trigger certificates
            console.log(`Assessment passed by user ${user.id}. Synchronizing completion state...`)
            try {
                const { syncCompletionState } = await import('@/lib/actions/completion-logic')
                await syncCompletionState(user.id, courseId)
            } catch (syncError) {
                console.error('Failed to sync completion state in assessment action:', syncError)
            }
        }

        revalidatePath(`/courses/${courseId}/assessments/${assessmentId}`)
        revalidatePath('/teacher/dashboard')
        revalidatePath('/teacher/grading-queue')

        // Notify Student of Results (Story 9.8)
        if (finalStatus === 'graded') {
            try {
                const { notifyAssessmentGraded } = await import('@/lib/services/notificationService')
                // Fetch assessment title if not already available
                const { data: assessmentMeta } = await supabase
                    .from('assessments')
                    .select('title')
                    .eq('id', assessmentId)
                    .single()

                await notifyAssessmentGraded(
                    user.id,
                    assessmentMeta?.title || 'Assessment',
                    finalScore,
                    !!passed,
                    `/courses/${courseId}/assessments/${assessmentId}/results/${attemptId}`
                )
            } catch (notifyError) {
                console.error('Failed to notify student of auto-graded assessment:', notifyError)
            }
        }

        return {
            success: true,
            grading: {
                requiresManualGrading,
                score: finalScore,
                passed: passed
            }
        }
    } catch (error: any) {
        console.error('Unexpected error in submitAssessmentAction:', error)
        return { success: false, error: error.message || 'An unexpected error occurred' }
    }
}

/**
 * Bulk Create Questions
 */
export async function createQuestionsBulkAction(
    assessmentId: string,
    questions: {
        sequence: number
        question_type: 'mcq' | 'short_answer' | 'file_upload'
        question_text: string
        question_metadata?: any
        points: number
    }[]
): Promise<{ success: boolean; error?: string }> {
    try {
        const supabase = createSessionClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return { success: false, error: 'Unauthorized' }
        }

        const questionsToCreate = questions.map(q => ({
            assessment_id: assessmentId,
            ...q
        }))

        // @ts-ignore - DB function expects strict Question type omitting auto-fields
        const { error } = await import('@/lib/db/assessments').then(m => m.createQuestionsBulk(questionsToCreate, supabase))

        if (error) {
            console.error('Error creating bulk questions:', error)
            return { success: false, error: 'Failed to create questions' }
        }

        revalidatePath(`/admin/courses/[courseId]/assessments/${assessmentId}`, 'page')
        return { success: true }
    } catch (error: any) {
        console.error('Unexpected error in createQuestionsBulkAction:', error)
        return { success: false, error: error.message || 'An unexpected error occurred' }
    }
}

/**
 * Get assessment export data (CSV)
 * Authenticated action that fetches data and enriches with user profiles
 */
export async function getAssessmentExportDataAction(
    assessmentId: string
): Promise<{
    data: {
        assessment: Assessment;
        questions: any[];
        attempts: any[];
    } | null;
    error?: string;
}> {
    try {
        const supabase = createSessionClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return { data: null, error: 'Unauthorized' }
        }

        // 1. Fetch raw assessment data (including attempts and answers)
        // We use the DB helper we created
        const { getAssessmentExportData } = await import('@/lib/db/assessments')
        const { data: exportData, error: dbError } = await getAssessmentExportData(assessmentId, supabase)

        if (dbError || !exportData) {
            console.error('Error fetching export data:', dbError)
            return { data: null, error: 'Failed to fetch assessment data' }
        }

        // 2. Fetch User Profiles
        // We use Admin Client to bypass RLS and ensure we get all user names/emails
        const { createAdminClient } = await import('@/lib/supabase/server')
        const adminSupabase = createAdminClient()

        const userIds = Array.from(new Set(exportData.attempts.map(a => a.user_id)))

        // Fetch profiles
        const { data: profiles, error: profilesError } = await adminSupabase
            .from('profiles')
            .select('id, email, full_name')
            .in('id', userIds)

        if (profilesError) {
            console.error('Error fetching profiles:', profilesError)
        }

        const profileMap = new Map(profiles?.map(p => [p.id, p]))

        // 3. Enrich Attempts
        const enrichedAttempts = exportData.attempts.map(attempt => {
            const profile = profileMap.get(attempt.user_id)
            return {
                ...attempt,
                user: {
                    email: profile?.email || 'Unknown',
                    full_name: profile?.full_name || 'Unknown User',
                    raw_user_meta_data: {}
                }
            }
        })

        return {
            data: {
                assessment: exportData.assessment,
                questions: exportData.questions,
                attempts: enrichedAttempts
            }
        }

    } catch (error: any) {
        console.error('Unexpected error in getAssessmentExportDataAction:', error)
        return { data: null, error: error.message || 'An unexpected error occurred' }
    }
}
