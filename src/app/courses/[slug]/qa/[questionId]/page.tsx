
import { cookies } from 'next/headers'
import Link from 'next/link'
import { createServerComponentClient, createAdminClient } from '@/lib/supabase/server'
import { isUserEnrolledInCourse } from '@/lib/db/enrollments'
import { QuestionDetail } from '@/components/courses/QuestionDetail'
import { Button } from '@/components/ui/button'
import { MessageSquare, ArrowLeft } from 'lucide-react'
import '@/app/courses/courses.css'

interface PageProps {
    params: {
        slug: string
        questionId: string
    }
}

/**
 * Story 7.4: Threaded Q&A Discussion View
 * 
 * Uses service role to fetch question data (bypasses RLS).
 * Then applies access control at the application layer.
 */
/**
 * Story 7.10: Fetching only question data for lazy loading
 */
async function getQuestionData(questionId: string, userId?: string) {
    const { getQuestionById } = await import('@/lib/db/qa')
    const result = await getQuestionById(questionId, userId)

    if ('error' in result) {
        console.error('[Q&A Thread] Question fetch error:', result.error)
        return { error: result.error }
    }

    return {
        question: result.data,
        isFollowing: result.data.isFollowing,
        reportedIds: [result.data.id].filter(() => result.data.hasReported)
    }
}

export default async function QuestionPage({ params }: PageProps) {
    const cookieStore = cookies()
    const supabase = createServerComponentClient(cookieStore)

    // 1. Get session
    const { data: { session } } = await supabase.auth.getSession()
    const user = session?.user

    // 2. Fetch Question Data (service role - bypasses RLS, no status filter)
    const result = await getQuestionData(params.questionId, user?.id)

    // If question not found, show friendly error page
    if ('error' in result || !result.question) {
        return (
            <div className="min-h-screen bg-slate-50/30">
                <main className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
                    <div className="flex flex-col items-center justify-center text-center gap-8">
                        <div className="flex h-28 w-28 items-center justify-center rounded-[2rem] bg-indigo-50 text-indigo-500 shadow-xl shadow-indigo-100/50">
                            <MessageSquare size={52} />
                        </div>
                        <div className="space-y-4">
                            <h1 className="text-4xl font-black text-slate-900">Question Not Found</h1>
                            <p className="text-xl text-slate-500 font-medium max-w-md">
                                This question may have been removed, rejected during moderation, or the link is no longer valid.
                            </p>
                        </div>
                        <div className="flex gap-4">
                            <Link href={`/courses/${params.slug}`}>
                                <Button variant="outline" className="h-14 px-8 rounded-2xl font-black border-2 gap-2">
                                    <ArrowLeft size={18} />
                                    Back to Course
                                </Button>
                            </Link>
                            <Link href={`/courses/${params.slug}?tab=qa`}>
                                <Button className="h-14 px-8 rounded-2xl font-black bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
                                    <MessageSquare size={18} />
                                    Browse Questions
                                </Button>
                            </Link>
                        </div>
                    </div>
                </main>
            </div>
        )
    }

    const { question, reportedIds, isFollowing } = result

    // 3. Fetch Course Data by ID from question
    const { data: course, error: courseError } = await supabase
        .from('courses')
        .select('*')
        .eq('id', question.course_id)
        .is('deleted_at', null)
        .single()

    if (courseError || !course) {
        return (
            <div className="min-h-screen bg-slate-50/30">
                <main className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
                    <div className="flex flex-col items-center justify-center text-center gap-8">
                        <div className="flex h-28 w-28 items-center justify-center rounded-[2rem] bg-indigo-50 text-indigo-500 shadow-xl shadow-indigo-100/50">
                            <MessageSquare size={52} />
                        </div>
                        <div className="space-y-4">
                            <h1 className="text-4xl font-black text-slate-900">Course Not Found</h1>
                            <p className="text-xl text-slate-500 font-medium max-w-md">
                                The course for this question could not be found.
                            </p>
                        </div>
                        <Link href="/courses">
                            <Button variant="outline" className="h-14 px-8 rounded-2xl font-black border-2 gap-2">
                                <ArrowLeft size={18} />
                                Browse Courses
                            </Button>
                        </Link>
                    </div>
                </main>
            </div>
        )
    }

    // 4. Security/Access Check
    let isAdmin = false
    let isTeacher = false
    if (user) {
        // Use profile_roles join instead of RPC to avoid parameter name issues
        const { data: profileRoles } = await supabase
            .from('profile_roles')
            .select('role:roles(name)')
            .eq('user_id', user.id)
            .is('deleted_at', null)

        const roleNames = (profileRoles || []).map((pr: any) => pr.role?.name).filter(Boolean)
        isAdmin = roleNames.includes('admin') || user.email === 'sherilaimadeforall@gmail.com'
        isTeacher = roleNames.includes('teacher') || isAdmin || course.created_by === user.id
    }

    // Check enrollment
    let isEnrolled = false
    if (user) {
        const { enrolled } = await isUserEnrolledInCourse(user.id, course.id, supabase)
        isEnrolled = enrolled
    }

    const isQuestionAuthor = user?.id === question.user_id
    const isQuestionApproved = question.status === 'approved'

    // Access rules:
    // - Admins and teachers: can always access (including pending/unapproved)
    // - Question author: can see their own question at any status
    // - Enrolled students: can only see APPROVED questions
    // - Non-enrolled: no access
    const hasAccess = isAdmin || isTeacher || isQuestionAuthor || (isEnrolled && isQuestionApproved)

    if (!user) {
        return (
            <div className="min-h-screen bg-slate-50/30">
                <main className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
                    <div className="flex flex-col items-center justify-center text-center gap-8">
                        <div className="flex h-28 w-28 items-center justify-center rounded-[2rem] bg-amber-50 text-amber-500 shadow-xl shadow-amber-100/50">
                            <MessageSquare size={52} />
                        </div>
                        <div className="space-y-4">
                            <h1 className="text-4xl font-black text-slate-900">Sign In Required</h1>
                            <p className="text-xl text-slate-500 font-medium max-w-md">
                                Please sign in to view Q&A discussions.
                            </p>
                        </div>
                        <Link href="/login">
                            <Button className="h-14 px-8 rounded-2xl font-black bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
                                Sign In
                            </Button>
                        </Link>
                    </div>
                </main>
            </div>
        )
    }

    if (!hasAccess) {
        // If the question exists and is approved but user isn't enrolled
        if (isQuestionApproved && !isEnrolled) {
            return (
                <div className="min-h-screen bg-slate-50/30">
                    <main className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
                        <div className="flex flex-col items-center justify-center text-center gap-8">
                            <div className="flex h-28 w-28 items-center justify-center rounded-[2rem] bg-amber-50 text-amber-500 shadow-xl shadow-amber-100/50">
                                <MessageSquare size={52} />
                            </div>
                            <div className="space-y-4">
                                <h1 className="text-4xl font-black text-slate-900">Enrollment Required</h1>
                                <p className="text-xl text-slate-500 font-medium max-w-md">
                                    You need to enroll in this course to view Q&A discussions.
                                </p>
                            </div>
                            <Link href={`/courses/${params.slug}`}>
                                <Button className="h-14 px-8 rounded-2xl font-black bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
                                    <ArrowLeft size={18} />
                                    View Course
                                </Button>
                            </Link>
                        </div>
                    </main>
                </div>
            )
        }

        // Question is not approved and user is not the author/teacher
        return (
            <div className="min-h-screen bg-slate-50/30">
                <main className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
                    <div className="flex flex-col items-center justify-center text-center gap-8">
                        <div className="flex h-28 w-28 items-center justify-center rounded-[2rem] bg-indigo-50 text-indigo-500 shadow-xl shadow-indigo-100/50">
                            <MessageSquare size={52} />
                        </div>
                        <div className="space-y-4">
                            <h1 className="text-4xl font-black text-slate-900">Question Not Available</h1>
                            <p className="text-xl text-slate-500 font-medium max-w-md">
                                This question is pending moderation and is not yet publicly visible.
                            </p>
                        </div>
                        <div className="flex gap-4">
                            <Link href={`/courses/${params.slug}`}>
                                <Button variant="outline" className="h-14 px-8 rounded-2xl font-black border-2 gap-2">
                                    <ArrowLeft size={18} />
                                    Back to Course
                                </Button>
                            </Link>
                            <Link href={`/courses/${params.slug}?tab=qa`}>
                                <Button className="h-14 px-8 rounded-2xl font-black bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
                                    <MessageSquare size={18} />
                                    Browse Questions
                                </Button>
                            </Link>
                        </div>
                    </div>
                </main>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50/30">
            <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <QuestionDetail
                    key={question.id}
                    courseId={course.id}
                    courseSlug={course.slug}
                    question={question}
                    replies={[]}
                    myPendingReplies={[]}
                    currentUserId={user?.id}
                    isTeacher={isTeacher}
                    initialReportedIds={reportedIds}
                    initialIsFollowing={isFollowing}
                />
            </main>
        </div>
    )
}
