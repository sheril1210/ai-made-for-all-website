import { notFound, redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { getAssessmentById, getAssessmentQuestions } from '@/lib/db/assessments'
import { AssessmentStartView } from '@/components/assessments/AssessmentStartView'

interface PageProps {
    params: {
        courseId: string
        assessmentId: string
    }
}

export default async function AssessmentStartPage({ params }: PageProps) {
    const { courseId, assessmentId } = params
    const supabase = createServerClient(cookies())

    // Auth check
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect(`/login?next=/courses/${courseId}/assessments/${assessmentId}`)
    }

    // Fetch assessment
    const { data: assessment, error } = await getAssessmentById(assessmentId)

    if (error || !assessment) {
        console.error('Error fetching assessment:', error)
        notFound()
    }

    // Fetch questions count
    const { data: questions } = await getAssessmentQuestions(assessmentId)
    const questionsCount = questions?.length || 0

    return (
        <AssessmentStartView
            courseId={courseId}
            assessment={assessment}
            questionsCount={questionsCount}
        />
    )
}
