import { notFound, redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { getAssessmentById, getAssessmentQuestions } from '@/lib/db/assessments'
import { getCourseBySlug } from '@/lib/db/courses'
import { AssessmentStartView } from '@/components/assessments/AssessmentStartView'

interface PageProps {
    params: {
        slug: string
        assessmentId: string
    }
}

export default async function AssessmentStartPage({ params }: PageProps) {
    const { slug, assessmentId } = params
    const supabase = createServerClient(cookies())

    // Auth check
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect(`/login?next=/courses/${slug}/assessments/${assessmentId}`)
    }

    // Fetch course to ensure existence and get ID
    const { data: course } = await getCourseBySlug(slug)
    if (!course) {
        notFound()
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
            courseId={course.id}
            courseSlug={slug}
            assessment={assessment}
            questionsCount={questionsCount}
        />
    )
}
