/**
 * Database operations for Learning History & Timeline
 * Epic 4: Module Delivery & Navigation
 * Story 4.8: Learning History & Timeline
 */

import { supabase } from '@/lib/supabase/client'
import { SupabaseClient } from '@supabase/supabase-js'
import { LearningActivity, CourseProgress, ModuleProgress } from '@/types' // Assuming these exist or we use local types if strictly needed
import { differenceInDays, parseISO, startOfDay } from 'date-fns'

// Re-using types if not fully exported:
export interface HistoryEvent {
    id: string
    type: 'course_enrolled' | 'module_completed' | 'course_completed' | 'certificate_earned'
    course_name: string
    module_name?: string
    timestamp: string
    duration_seconds?: number
    course_slug?: string
    module_slug?: string
}

export interface LearningStats {
    total_time_seconds: number
    total_modules_completed: number
    total_courses_completed: number
    current_streak_days: number
    last_learning_date: string | null
}

export interface HistoryFilters {
    dateRange?: 'all' | 'today' | 'week' | 'month'
    courseId?: string
    activityType?: ('enrolled' | 'completed' | 'certificate')[]
}

/**
 * Get learning history timeline events
 */
export async function getLearningHistory(
    userId: string,
    filters: HistoryFilters = {},
    client: SupabaseClient = supabase
): Promise<{ data: HistoryEvent[]; error: Error | null }> {
    try {
        const events: HistoryEvent[] = []

        // 1. Fetch Enrollments (Course Enrolled & Course Completed & Certificates)
        let enrollmentsQuery = client
            .from('enrollments')
            .select(`
                id,
                enrolled_at,
                completed_at,
                status,
                courses (title, slug)
            `)
            .eq('user_id', userId)
            .is('deleted_at', null)

        if (filters.courseId) {
            enrollmentsQuery = enrollmentsQuery.eq('course_id', filters.courseId)
        }

        const { data: enrollments, error: enrollmentsError } = await enrollmentsQuery

        if (enrollmentsError) throw enrollmentsError

        enrollments?.forEach((enrollment: any) => {
            const courseTitle = enrollment.courses?.title || 'Unknown Course'
            const courseSlug = enrollment.courses?.slug || '#'

            // Event: Enrolled
            if (!filters.activityType || filters.activityType.includes('enrolled')) {
                // Filter by date if needed (client side or enhance query logic for strictness)
                // simpler to filter post-merge if volume isn't massive logic
                events.push({
                    id: `enrolled_${enrollment.id}`,
                    type: 'course_enrolled',
                    course_name: courseTitle,
                    course_slug: courseSlug,
                    timestamp: enrollment.enrolled_at,
                })
            }

            // Event: Course Completed & Certificate (derived)
            if (enrollment.status === 'completed' && enrollment.completed_at) {
                if (!filters.activityType || filters.activityType.includes('completed')) {
                    events.push({
                        id: `completed_${enrollment.id}`,
                        type: 'course_completed',
                        course_name: courseTitle,
                        course_slug: courseSlug,
                        timestamp: enrollment.completed_at,
                    })
                }
                if (!filters.activityType || filters.activityType.includes('certificate')) {
                    events.push({
                        id: `cert_${enrollment.id}`,
                        type: 'certificate_earned',
                        course_name: courseTitle,
                        course_slug: courseSlug,
                        timestamp: enrollment.completed_at, // Same as completion for now
                    })
                }
            }
        })

        // 2. Fetch Module Completions
        let modulesQuery = client
            .from('module_progress')
            .select(`
                id,
                completed_at,
                time_spent_seconds,
                modules (title, slug),
                courses (id, title, slug)
            `)
            .eq('user_id', userId)
            .eq('status', 'completed')
            .not('completed_at', 'is', null) // Ensure timestamps exist for timeline
            .is('deleted_at', null)

        if (filters.courseId) {
            modulesQuery = modulesQuery.eq('course_id', filters.courseId)
        }

        const { data: moduleProgress, error: modulesError } = await modulesQuery

        if (modulesError) throw modulesError

        moduleProgress?.forEach((progress: any) => {
            if (!filters.activityType || filters.activityType.includes('completed')) {
                events.push({
                    id: `mod_completed_${progress.id}`,
                    type: 'module_completed',
                    course_name: progress.courses?.title || 'Unknown Course',
                    module_name: progress.modules?.title || 'Unknown Module',
                    course_slug: progress.courses?.slug || '#',
                    module_slug: progress.modules?.slug || '#',
                    timestamp: progress.completed_at,
                    duration_seconds: progress.time_spent_seconds
                })
            }
        })

        // 3. Sort & Filter by Date Range (Post-processing for combined streams)
        // Sort descending
        events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

        // Apply Date Range Filter
        let filteredEvents = events
        if (filters.dateRange && filters.dateRange !== 'all') {
            const now = new Date()
            const todayStart = startOfDay(now)

            filteredEvents = events.filter(event => {
                const eventDate = new Date(event.timestamp)
                if (filters.dateRange === 'today') {
                    return eventDate >= todayStart
                }
                if (filters.dateRange === 'week') {
                    const weekAgo = new Date(now)
                    weekAgo.setDate(weekAgo.getDate() - 7)
                    return eventDate >= weekAgo
                }
                if (filters.dateRange === 'month') {
                    const monthAgo = new Date(now)
                    monthAgo.setMonth(monthAgo.getMonth() - 1)
                    return eventDate >= monthAgo
                }
                return true
            })
        }

        return { data: filteredEvents, error: null }
    } catch (err) {
        return {
            data: [],
            error: err instanceof Error ? err : new Error('Unknown error fetching learning history'),
        }
    }
}

/**
 * Get learning statistics
 */
export async function getLearningStats(
    userId: string,
    client: SupabaseClient = supabase
): Promise<{ data: LearningStats | null; error: Error | null }> {
    try {
        // 1. Total Learning Time (from learning_sessions for accuracy or aggregated module_progress)
        // Using module_progress sum might be faster/easier if session rows are huge, but sessions is granular.
        // Let's use `module_progress` sumOf(time_spent) as primary source for 'Total Time on Content'.
        const { data: timeData, error: timeError } = await client
            .from('module_progress')
            .select('time_spent_seconds')
            .eq('user_id', userId)

        const totalTime = timeData?.reduce((acc, curr) => acc + (curr.time_spent_seconds || 0), 0) || 0

        // 2. Completed Counts
        const { count: completedModules } = await client
            .from('module_progress')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('status', 'completed')

        const { count: completedCourses } = await client
            .from('enrollments')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('status', 'completed')

        // 3. Streak Calculation (using learning_sessions)
        // Get distinct dates from learning_sessions desc
        const { data: sessionDates, error: sessionError } = await client
            .from('learning_sessions')
            .select('session_start')
            .eq('user_id', userId)
            .order('session_start', { ascending: false })

        let currentStreak = 0
        let lastLearningDate: string | null = null

        if (sessionDates && sessionDates.length > 0) {
            lastLearningDate = sessionDates[0].session_start
            const uniqueDates = Array.from(new Set(
                sessionDates.map(s => startOfDay(parseISO(s.session_start)).toISOString())
            ))

            // Calculate streak
            const today = startOfDay(new Date())
            let streakParam = today

            // If last learning was today, streak includes today. If yesterday, it continues.
            // If older, streak is 0 (unless we strictly count active streaks)
            // Implementation: Count backwards from latest date if it is Today or Yesterday.

            const latest = parseISO(uniqueDates[0])
            const diffFromToday = differenceInDays(today, latest)

            if (diffFromToday <= 1) {
                // Streak is active
                currentStreak = 1 // Start with 1 for the latest day
                for (let i = 0; i < uniqueDates.length - 1; i++) {
                    const current = parseISO(uniqueDates[i])
                    const prev = parseISO(uniqueDates[i + 1])
                    if (differenceInDays(current, prev) === 1) {
                        currentStreak++
                    } else {
                        break
                    }
                }
            } else {
                currentStreak = 0
            }
        }

        return {
            data: {
                total_time_seconds: totalTime,
                total_modules_completed: completedModules || 0,
                total_courses_completed: completedCourses || 0,
                current_streak_days: currentStreak,
                last_learning_date: lastLearningDate
            },
            error: null
        }

    } catch (err) {
        return {
            data: null,
            error: err instanceof Error ? err : new Error('Unknown error fetching stats'),
        }
    }
}
