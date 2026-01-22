import { notFound, redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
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
    const { data: course } = await supabase
        .from('courses')
        .select('*')
        .eq('slug', slug)
        .single()

    if (!course) {
        notFound()
    }

    // Fetch attempt
    const { data: attempt, error: attemptError } = await supabase
        .from('student_assessment_attempts')
        .select('*')
        .eq('id', attemptId)
        .single()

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
        // If submitted, redirect to Course Page (bypassing results page as per Story 5.2 update)
        redirect(`/courses/${slug}`)
    }

    // Fetch assessment details
    const { data: assessment, error: assessmentError } = await supabase
        .from('assessments')
        .select('*')
        .eq('id', assessmentId)
        .single()

    if (assessmentError || !assessment) {
        console.error('Assessment not found:', assessmentError)
        notFound()
    }

    // Fetch questions (sanitized)
    const { data: rawQuestions, error: questionsError } = await supabase
        .from('questions')
        .select('*')
        .eq('assessment_id', assessmentId)
        .is('deleted_at', null)
        .order('sequence', { ascending: true })

    if (questionsError || !rawQuestions) {
        console.error('Questions not found:', questionsError)
        notFound()
    }

    // Sanitize questions
    const questions = rawQuestions.map((q) => {
        const metadata = q.question_metadata as any
        if (metadata) {
            // Remove correct answer and internal notes using destructuring
            const { correctAnswer, explanation, ...publicMetadata } = metadata
            return {
                ...q,
                question_metadata: publicMetadata,
            }
        }
        return q
    })

    // Fetch existing answers (for resume functionality)
    const { data: initialAnswers, error: answersError } = await supabase
        .from('student_answers')
        .select('*')
        .eq('attempt_id', attemptId)
        .is('deleted_at', null)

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
