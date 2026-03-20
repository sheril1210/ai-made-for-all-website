import { createServerClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { AssessmentStartView } from '@/components/assessments/AssessmentStartView'

interface PageProps {
    params: {
        slug: string
        assessmentId: string
    }
}

export default async function AssessmentStartPage({ params }: PageProps) {
    try {
        const { slug, assessmentId } = params
        const supabase = createServerClient(cookies())

        // 1. Check Auth
        const { data: { user } } = await supabase.auth.getUser()

        // 2. Check Course (RAW QUERY)
        const { data: course, error: courseError } = await supabase
            .from('courses')
            .select('id, title, status')
            .eq('slug', slug)
            .single()

        // 3. Check Assessment (RAW QUERY)
        const { data: assessment, error: assessmentError } = await supabase
            .from('assessments')
            .select('id, module_id, title, description, assessment_type, time_limit_minutes, passing_score, max_attempts, status, created_at, updated_at, deleted_at')
            .eq('id', assessmentId)
            .single()

        // 4. Questions Count (RAW QUERY)
        const { count: questionsCount } = await supabase
            .from('questions')
            .select('*', { count: 'exact', head: true })
            .eq('assessment_id', assessmentId)

        // 5. Check for Completed Attempt
        // We need to know if the user has ALREADY submitted this assessment.
        let completedAttempt = null
        if (user) {
            const { data } = await supabase
                .from('student_assessment_attempts')
                .select('id, score, passed, submitted_at')
                .eq('user_id', user.id)
                .eq('assessment_id', assessmentId)
                .eq('status', 'submitted')
                .is('deleted_at', null)
                .single()
            completedAttempt = data
        }

        // If everything is perfect, just render the page
        if (user && course && assessment) {
            return (
                <AssessmentStartView
                    courseId={course.id}
                    courseSlug={slug}
                    assessment={assessment}
                    questionsCount={questionsCount || 0}
                    completedAttempt={completedAttempt}
                />
            )
        }

        // Otherwise show distinct error dashboard
        return (
            <div className="p-8 max-w-4xl mx-auto space-y-6">
                <div className="bg-amber-50 border-l-4 border-amber-500 p-4">
                    <h1 className="text-xl font-bold text-amber-900">Diagnosis Dashboard (RAW MODE - NO VIEW)</h1>
                    <p className="text-amber-700">We found the route, but something is missing.</p>
                </div>

                <div className="grid gap-4 bg-slate-100 p-6 rounded-xl font-mono text-sm shadow-inner">
                    {/* Auth Status */}
                    <div className={`flex items-center justify-between p-3 rounded ${user ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        <span>User Authentication</span>
                        <span className="font-bold">{user ? `Logged In (${user.email})` : 'NOT LOGGED IN (Redirect Required)'}</span>
                    </div>

                    {/* Course Status */}
                    <div className={`flex items-center justify-between p-3 rounded ${course ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        <span>Course Check ({slug})</span>
                        <span className="font-bold">
                            {course ? `Found: ${course.title} (${course.status})` : `FAILED: ${courseError?.message || 'Not Found'}`}
                        </span>
                    </div>

                    {/* Assessment Status */}
                    <div className={`flex items-center justify-between p-3 rounded ${assessment ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        <span>Assessment Check ({assessmentId})</span>
                        <span className="font-bold">
                            {assessment ? `Found: ${assessment.title} (${assessment.status})` : `FAILED: ${assessmentError?.message || 'Not Found (RLS Blocked?)'}`}
                        </span>
                    </div>

                    <div className="p-3 bg-white rounded border border-slate-200 mt-2">
                        <strong>Raw Params:</strong>
                        <pre className="text-xs text-slate-500 mt-1">{JSON.stringify(params, null, 2)}</pre>
                    </div>
                </div>

                {!user && (
                    <Link
                        href={`/login?next=/courses/${slug}/assessments/${assessmentId}`}
                        className="inline-block px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700"
                    >
                        Log In to Fix
                    </Link>
                )}
            </div>
        )
    } catch (criticalError: any) {
        return (
            <div className="p-10 bg-red-100 text-red-900 border-4 border-red-500 rounded-xl m-10">
                <h1 className="text-3xl font-black">CRITICAL CRASH (RAW QUERY)</h1>
                <p>The diagnosis dashboard itself crashed.</p>
                <pre className="mt-4 p-4 bg-red-50 rounded border border-red-200 overflow-auto">
                    {criticalError?.message || String(criticalError)}
                    {'\n'}
                    {criticalError?.stack}
                </pre>
            </div>
        )
    }
}
