import { notFound, redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { QuizInterface } from '@/components/assessments/QuizInterface'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

interface PageProps {
    params: {
        slug: string
        assessmentId: string
        attemptId: string
    }
}

export default async function AssessmentAttemptPage({ params }: PageProps) {
    const { slug, assessmentId, attemptId } = params
    const supabase = createServerClient(cookies())

    // Admin client for checking history (bypass RLS for previous attempt lookup)
    const adminSupabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Parallel Fetching: Info & Attempt
    const [fetchedUser, fetchedCourse, fetchedAttempt, fetchedAssessment] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from('courses').select('*').eq('slug', slug).single(),
        supabase.from('student_assessment_attempts').select('*').eq('id', attemptId).single(),
        supabase.from('assessments').select('*').eq('id', assessmentId).single()
    ])

    const user = fetchedUser.data.user
    if (!user) {
        redirect(`/login?next=/courses/${slug}/assessments/${assessmentId}/attempt/${attemptId}`)
    }

    const course = fetchedCourse.data
    if (!course) notFound()

    const attempt = fetchedAttempt.data
    if (!attempt || attempt.user_id !== user.id) notFound()

    // Status check
    if (attempt.status !== 'in_progress') {
        redirect(`/courses/${slug}/assessments/${assessmentId}/results/${attemptId}`)
    }

    const assessment = fetchedAssessment.data
    if (!assessment) notFound()


    // Parallel Fetching: Content (Questions & Answers)
    const [fetchedQuestions, fetchedAnswers] = await Promise.all([
        supabase.from('questions')
            .select('*')
            .eq('assessment_id', assessmentId)
            .is('deleted_at', null)
            .order('sequence', { ascending: true }),
        supabase.from('student_answers')
            .select('*')
            .eq('attempt_id', attemptId)
            .is('deleted_at', null)
    ])

    const rawQuestions = fetchedQuestions.data || []
    const initialAnswers = fetchedAnswers.data || []

    // STORY 5.8: Retry Logic (Hints & Previous Wrong Answers)
    const previousWrongAnswersMap: Record<string, { selectedOption?: string }> = {}

    if (attempt.attempt_number > 1) {
        // Fetch the immediately preceding attempt (n-1)
        // Use Admin Client to ensure we can see it regardless of RLS complexity
        const { data: previousAttempt } = await adminSupabase
            .from('student_assessment_attempts')
            .select('id')
            .eq('user_id', user.id)
            .eq('assessment_id', assessmentId)
            .eq('attempt_number', attempt.attempt_number - 1)
            .single()

        if (previousAttempt) {
            // Fetch answers from that attempt which were INCORRECT
            const { data: wrongAnswers } = await adminSupabase
                .from('student_answers')
                .select('question_id, answer_metadata, is_correct')
                .eq('attempt_id', previousAttempt.id)
                .is('deleted_at', null)
                .eq('is_correct', false) // Only care about wrong ones

            if (wrongAnswers) {
                wrongAnswers.forEach(ans => {
                    const metadata = ans.answer_metadata as any
                    previousWrongAnswersMap[ans.question_id] = {
                        selectedOption: metadata?.selectedOption
                    }
                })
            }
        }
    }

    // Sanitize questions AND Inject Hints
    const questions = rawQuestions.map((q) => {
        const metadata = q.question_metadata as any
        const previousWrong = previousWrongAnswersMap[q.id]

        if (metadata) {
            // Remove correct answer and internal notes using destructuring
            const { correctAnswer, explanation, ...publicMetadata } = metadata

            // STORY 5.8: Inject Hint if previous attempt was wrong for this question
            if (previousWrong) {
                // Ensure hint is available (it might be undefined in metadata)
                if (metadata.hint) {
                    publicMetadata.hint = metadata.hint
                }

                // Inject the specific wrong option selected previously (for MCQs)
                if (previousWrong.selectedOption) {
                    publicMetadata.previousWrongOption = previousWrong.selectedOption
                }
            } else {
                // If not wrong previously (or first attempt), DO NOT leak hint
                if (publicMetadata.hint) {
                    delete publicMetadata.hint
                }
            }

            return {
                ...q,
                question_metadata: publicMetadata,
            }
        }
        return q
    })

    return (
        <QuizInterface
            courseId={course.id}
            courseSlug={slug}
            assessment={assessment}
            attempt={attempt}
            questions={questions}
            initialAnswers={initialAnswers || []}
        />
    )
}
