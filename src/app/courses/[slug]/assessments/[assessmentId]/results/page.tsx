import { createServerClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { redirect, notFound } from 'next/navigation'
import { AssessmentResultView } from '@/components/assessments/AssessmentResultView'

interface PageProps {
    params: {
        slug: string
        assessmentId: string
    }
}

export default async function AssessmentResultsPage({ params }: PageProps) {
    const { slug, assessmentId } = params
    const supabase = createServerClient(cookies())

    // 1. Auth Check
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        redirect(`/login?next=/courses/${slug}/assessments/${assessmentId}/results`)
    }

    // 2. Fetch Course (for ID)
    const { data: course } = await supabase
        .from('courses')
        .select('id, title')
        .eq('slug', slug)
        .single()

    if (!course) {
        notFound()
    }

    // 3. Fetch Assessment Metadata
    const { data: assessment } = await supabase
        .from('assessments')
        .select('*')
        .eq('id', assessmentId)
        .single()

    if (!assessment) {
        notFound()
    }

    // 4. Fetch Latest Submitted Attempt
    // We want the most recent *submitted* attempt.
    const { data: attempt } = await supabase
        .from('student_assessment_attempts')
        .select('*')
        .eq('user_id', user.id)
        .eq('assessment_id', assessmentId)
        .in('status', ['submitted', 'graded'])
        .is('deleted_at', null)
        .order('submitted_at', { ascending: false })
        .limit(1)
        .single()

    // If no submitted attempt, they shouldn't be here. Redirect to start.
    if (!attempt) {
        redirect(`/courses/${slug}/assessments/${assessmentId}`)
    }

    // 5. Fetch Questions (ordered)
    const { data: questions } = await supabase
        .from('questions')
        .select('*')
        .eq('assessment_id', assessmentId)
        .order('sequence', { ascending: true })

    // 6. Fetch Student Answers for this specific attempt
    const { data: answers } = await supabase
        .from('student_answers')
        .select('*')
        .eq('attempt_id', attempt.id)


    // 7. Calculate Attempts Remaining & Logic
    const { data: allAttempts } = await supabase
        .from('student_assessment_attempts')
        .select('attempt_number')
        .eq('user_id', user.id)
        .eq('assessment_id', assessmentId)

    // User Requirement: Max 3 attempts default
    const maxAttempts = assessment.max_attempts || 3

    // Find max attempt number used so far
    const maxUsed = Math.max(...(allAttempts?.map(a => a.attempt_number) || [0]), 0)
    const attemptsRemaining = Math.max(0, maxAttempts - maxUsed)

    // 8. Calculate Partial Grading status
    // A question is partially graded if it's not auto-graded (is_correct is null) AND not manually graded (graded_at is null)
    // Actually, looking at previous API logic:
    // const isPartiallyGraded = answers?.some(a => a.graded_at === null && a.is_correct === null)
    const isPartiallyGraded = answers?.some((a: any) => a.graded_at === null && a.is_correct === null) || false
    const isPendingReview = attempt.status === 'submitted' && attempt.score === null

    // 9. Total Points
    const totalPoints = questions?.reduce((sum, q) => sum + q.points, 0) || 0

    return (
        <AssessmentResultView
            courseId={course.id}
            courseSlug={slug}
            assessment={{
                ...assessment,
                max_attempts: maxAttempts
            }}
            attempt={attempt}
            questions={questions || []}
            answers={answers || []}
            isPartiallyGraded={isPartiallyGraded}
            isPendingReview={isPendingReview}
            attemptsRemaining={attemptsRemaining}
            totalPoints={totalPoints}
        />
    )
}
