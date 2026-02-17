import { createServerComponentClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getLearningHistory, getLearningStats, HistoryFilters as HFilters } from '@/lib/db/history'
import { LearningHistoryPage } from '@/components/dashboard/history/learning-history-page'

export const metadata = {
    title: 'Learning History | AI Made For All',
    description: 'View your learning progress and timeline.',
}

interface PageProps {
    searchParams: { [key: string]: string | string[] | undefined }
}

export default async function HistoryPage({ searchParams }: PageProps) {
    const cookieStore = cookies()
    const supabase = createServerComponentClient(cookieStore)

    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
        redirect('/login')
    }

    const userId = session.user.id

    // Parse filters
    const dateRange = typeof searchParams.dateRange === 'string' ? searchParams.dateRange : 'all'
    const courseId = typeof searchParams.courseId === 'string' ? searchParams.courseId : undefined
    const activityTypeParam = typeof searchParams.activityType === 'string' ? searchParams.activityType : 'all'
    const sortBy = typeof searchParams.sortBy === 'string' ? searchParams.sortBy : 'newest'

    let activityTypes: HFilters['activityType'] = undefined
    if (activityTypeParam !== 'all') {
        if (activityTypeParam === 'enrolled') activityTypes = ['enrolled']
        else if (activityTypeParam === 'completed') activityTypes = ['completed'] // completed activities
        else if (activityTypeParam === 'certificate') activityTypes = ['certificate']
        else if (activityTypeParam === 'module') activityTypes = ['completed'] // module completed
    }

    // Fetch History
    const { data: events } = await getLearningHistory(userId, {
        dateRange: dateRange as any,
        courseId,
        activityType: activityTypes,
        sortBy: sortBy as any
    }, supabase)

    // Fetch Stats
    const { data: stats } = await getLearningStats(userId, supabase)

    // Fetch enrolled courses for filter
    // We only want courses the user has interacted with? Or all courses?
    // "Filter by course (dropdown showing enrolled courses)" -> Enrolled courses.
    const { data: enrollments } = await supabase
        .from('enrollments')
        .select(`
            course_id,
            courses (id, title)
        `)
        .eq('user_id', userId)
        .is('deleted_at', null)

    // Deduplicate courses just in case
    const uniqueCoursesMap = new Map()
    enrollments?.forEach((e: any) => {
        if (e.courses) {
            uniqueCoursesMap.set(e.courses.id, { id: e.courses.id, title: e.courses.title })
        }
    })
    const courses = Array.from(uniqueCoursesMap.values())

    return (
        <LearningHistoryPage
            stats={stats}
            events={events || []}
            courses={courses}
        />
    )
}
