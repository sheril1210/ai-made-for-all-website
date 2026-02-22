
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { createServerComponentClient } from '@/lib/supabase/server'
import { getCourseBySlug } from '@/lib/db/courses'
import { getQuestionWithReplies } from '@/lib/db/qa'
import { isUserEnrolledInCourse } from '@/lib/db/enrollments'
import { QuestionDetail } from '@/components/courses/QuestionDetail'

interface PageProps {
    params: {
        slug: string
        questionId: string
    }
}

export default async function QuestionPage({ params }: PageProps) {
    const cookieStore = cookies()
    const supabase = createServerComponentClient(cookieStore)

    // 1. Fetch Course Data
    const { data: course, error: courseError } = await getCourseBySlug(params.slug, supabase)
    if (courseError || !course) {
        notFound()
    }

    // 2. Fetch Question Data
    const result = await getQuestionWithReplies(params.questionId)
    if ('error' in result || !result.question) {
        notFound()
    }

    const { question, replies } = result

    // 3. Security/Access Check
    const { data: { session } } = await supabase.auth.getSession()
    const user = session?.user

    // Fetch roles for admin/teacher check
    let isAdmin = false
    let isTeacher = false
    if (user) {
        const { data: roles } = await supabase.rpc('get_user_roles', { user_id: user.id })
        const userRoles = roles || []
        isAdmin = userRoles.includes('admin') || user.email === 'sherilaimadeforall@gmail.com'
        isTeacher = userRoles.includes('teacher') || isAdmin || course.created_by === user.id
    }

    // Check enrollment
    let isEnrolled = false
    if (user) {
        const { enrolled } = await isUserEnrolledInCourse(user.id, course.id, supabase)
        isEnrolled = enrolled
    }

    // Only allow access if authenticated and (enrolled or teacher or question author)
    const isQuestionAuthor = user?.id === question.user?.id
    const hasAccess = isAdmin || isTeacher || isEnrolled || isQuestionAuthor

    if (!hasAccess) {
        notFound() // Or redirect to course page
    }

    return (
        <div className="min-h-screen bg-slate-50/30">
            <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <QuestionDetail
                    courseId={course.id}
                    courseSlug={course.slug}
                    question={question}
                    replies={replies}
                    currentUserId={user?.id}
                    isTeacher={isTeacher}
                />
            </main>
        </div>
    )
}
