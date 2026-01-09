import { notFound, redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import {
    getAssessmentById,
    getAssessmentQuestions,
    getAssessmentAttempt,
    getStudentAnswers
} from '@/lib/db/assessments'
import { getCourseBySlug } from '@/lib/db/courses'
import { QuizInterface } from '@/components/assessments/QuizInterface'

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

    // Auth check
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect(`/login?next=/courses/${slug}/assessments/${assessmentId}/attempt/${attemptId}`)
    }

    // Fetch course
    const { data: course } = await getCourseBySlug(slug)
    if (!course) {
        notFound()
    }

    // Fetch attempt
    const { data: attempt, error: attemptError } = await getAssessmentAttempt(attemptId)

    if (attemptError || !attempt) {
        console.error('Error fetching attempt:', attemptError)
        notFound()
    }

    // Security checks
    if (attempt.user_id !== user.id) {
        // Unauthorized access to another user's attempt
        notFound()
    }

    if (attempt.status !== 'in_progress') {
        // If submitted, redirect to results
        redirect(`/courses/${slug}/assessments/${assessmentId}/results/${attemptId}`)
    }

    // Fetch assessment details
    const { data: assessment, error: assessmentError } = await getAssessmentById(assessmentId)

    if (assessmentError || !assessment) {
        console.error('Assessment not found:', assessmentError)
        notFound()
    }

    // Fetch questions (sanitized)
    const { data: questions, error: questionsError } = await getAssessmentQuestions(assessmentId)

    if (questionsError || !questions) {
        console.error('Questions not found:', questionsError)
        notFound()
    }

    // Fetch existing answers (for resume functionality)
    const { data: initialAnswers, error: answersError } = await getStudentAnswers(attemptId)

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
