import { Suspense } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { getAssessmentAttemptDetail } from '@/lib/actions/teacher-grading'
import { GradingAssessmentView } from '@/components/teacher/grading/GradingAssessmentView'
import { redirect, notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

interface PageProps {
    params: Promise<{ attemptId: string }>
}

export default async function GradingPage({ params }: PageProps) {
    const { attemptId } = await params
    const { data: attempt, error } = await getAssessmentAttemptDetail(attemptId)

    if (error || !attempt) {
        if (error === 'Attempt not found') return notFound()
        // Handle other errors gracefully
        return <div>Error loading assessment</div>
    }

    // Redirect if already graded? 
    // Maybe not, allow re-visiting/re-grading.

    return (
        <>
            <Navbar />
            <div className="container mx-auto p-6 bg-slate-50 min-h-screen">
                <Suspense fallback={<div>Loading assessment...</div>}>
                    <GradingAssessmentView
                        attemptId={attemptId}
                        initialData={attempt}
                    />
                </Suspense>
            </div>
        </>
    )
}
