import { createServerClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export default async function MyLearningResultsPage({
    searchParams,
}: {
    searchParams: { assessmentId?: string }
}) {
    const { assessmentId } = searchParams

    if (!assessmentId) {
        // Fallback: If no ID, redirect to my-learning home or dashboard
        // Since we don't have a specific design for "all results", we redirect to dashboard
        // or show a simple message. For now, redirect to dashboard.
        redirect('/dashboard')
    }

    const supabase = createServerClient(cookies())

    // We need the Course Slug to construct the canonical URL
    const { data: assessment } = await supabase
        .from('assessments')
        .select('course_id, courses(slug)')
        .eq('id', assessmentId)
        .single()

    if (assessment && assessment.courses) {
        // @ts-ignore - Supabase types might be array or single depending on generation, casting safely
        const slug = Array.isArray(assessment.courses) ? assessment.courses[0].slug : assessment.courses.slug
        redirect(`/courses/${slug}/assessments/${assessmentId}/results`)
    }

    // If assessment not found, 404
    redirect('/404')
}
