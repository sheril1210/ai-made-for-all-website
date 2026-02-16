/**
 * Database operations for Learning History & Timeline
 * Epic 4: Module Delivery & Navigation
 * Story 4.8: Learning History & Timeline
 * Story 6.9: Dreyfus Progression History & Timeline
 */

import { supabase } from '@/lib/supabase/client'
import { SupabaseClient } from '@supabase/supabase-js'
import { differenceInDays, parseISO, startOfDay } from 'date-fns'
import { getAllStageRequirements } from '@/lib/services/dreyfus-service'
import { DreyfusStage } from '@/types/course'

// Re-using types if not fully exported:
export interface HistoryEvent {
    id: string
    type: 'course_enrolled' | 'module_completed' | 'course_completed' | 'certificate_earned' | 'stage_advancement'
    course_name?: string
    module_name?: string
    timestamp: string
    duration_seconds?: number
    course_slug?: string
    module_slug?: string
    dreyfus_stage?: string // For stage_advancement and certificate_earned
    certificate_id?: string // Link to certificate for course_completed/certificate_earned
}

export interface LearningStats {
    total_time_seconds: number
    total_modules_completed: number
    total_courses_completed: number
    current_streak_days: number
    last_learning_date: string | null
    current_dreyfus_stage: DreyfusStage
    total_certificates_earned: number
    total_assessments_passed: number
    last_progression_date: string | null
}

export interface HistoryFilters {
    dateRange?: 'all' | 'today' | 'week' | 'month'
    courseId?: string
    activityType?: ('enrolled' | 'completed' | 'certificate' | 'stage_advancement')[]
    sortBy?: 'newest' | 'oldest'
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

        // 1. Fetch Certificates first to map them to course completions
        const { data: certificates, error: certError } = await client
            .from('certificates')
            .select('*')
            .eq('user_id', userId)
            .is('deleted_at', null)

        if (certError) console.error('Error fetching certificates:', certError)

        const courseCertificateMap = new Map<string, string>()
        certificates?.forEach((cert: any) => {
            if (cert.course_id) {
                courseCertificateMap.set(cert.course_id, cert.id)
            }
        })

        // 2. Fetch Enrollments (Course Enrolled & Course Completed)
        let enrollmentsQuery = client
            .from('enrollments')
            .select(`
                id,
                course_id,
                enrolled_at,
                completed_at,
                status,
                courses (id, title, slug, dreyfus_stage)
            `)
            .eq('user_id', userId)
            .is('deleted_at', null)

        if (filters.courseId) {
            enrollmentsQuery = enrollmentsQuery.eq('course_id', filters.courseId)
        }

        const { data: enrollments, error: enrollmentsError } = await enrollmentsQuery

        if (enrollmentsError) throw enrollmentsError

        // Store completed courses for stage calculation
        const completedCourses: { stage: string; date: Date }[] = []

        enrollments?.forEach((enrollment: any) => {
            const courseTitle = enrollment.courses?.title || 'Unknown Course'
            const courseSlug = enrollment.courses?.slug || '#'
            const courseStage = enrollment.courses?.dreyfus_stage
            const courseId = enrollment.courses?.id

            // Event: Enrolled
            if (!filters.activityType || filters.activityType.includes('enrolled')) {
                events.push({
                    id: `enrolled_${enrollment.id}`,
                    type: 'course_enrolled',
                    course_name: courseTitle,
                    course_slug: courseSlug,
                    timestamp: enrollment.enrolled_at,
                })
            }

            // Event: Course Completed
            if (enrollment.status === 'completed' && enrollment.completed_at) {
                if (!filters.activityType || filters.activityType.includes('completed')) {
                    events.push({
                        id: `completed_${enrollment.id}`,
                        type: 'course_completed',
                        course_name: courseTitle,
                        course_slug: courseSlug,
                        timestamp: enrollment.completed_at,
                        dreyfus_stage: courseStage, // Add stage info
                        certificate_id: courseId ? courseCertificateMap.get(courseId) : undefined // Link certificate
                    })
                }

                if (courseStage) {
                    completedCourses.push({
                        stage: courseStage,
                        date: new Date(enrollment.completed_at)
                    })
                }
            }
        })

        // 3. Add Certificate Events (Explicit source)
        certificates?.forEach((cert: any) => {
            // Check filters
            if (filters.courseId && cert.course_id !== filters.courseId) return;

            if (!filters.activityType || filters.activityType.includes('certificate')) {
                events.push({
                    id: `cert_${cert.id}`,
                    type: 'certificate_earned',
                    course_name: cert.course_title,
                    course_slug: '#',
                    timestamp: cert.issued_date || cert.completion_date,
                    dreyfus_stage: cert.dreyfus_stage,
                    certificate_id: cert.id
                })
            }
        })


        // 4. Fetch Module Completions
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

        // 5. Reconstruct Stage Advancements
        if (!filters.activityType || filters.activityType.includes('stage_advancement')) {
            try {
                // Determine stage advancements based on completed courses history
                const requirements = await getAllStageRequirements(client);

                // Sort completed courses by date ascending for calculation
                completedCourses.sort((a, b) => a.date.getTime() - b.date.getTime());

                let beginnerCount = 0;
                let intermediateCount = 0;
                let competentCount = 0;
                let proficientCount = 0;
                let expertCount = 0;

                const milestones = {
                    intermediate: false,
                    competent: false,
                    proficient: false,
                    expert: false
                };

                for (const course of completedCourses) {
                    if (course.stage === 'beginner') beginnerCount++;
                    if (course.stage === 'intermediate') intermediateCount++;
                    if (course.stage === 'competent') competentCount++;
                    if (course.stage === 'proficient') proficientCount++;
                    if (course.stage === 'expert') expertCount++;

                    // Helper to get requirement for transitioning FROM a stage TO another
                    const getReq = (fromStage: string, toStage: string) => {
                        return requirements.find(r => r.stage === fromStage && r.next_stage === toStage);
                    };

                    // Check Intermediate Requirement (From Beginner -> Intermediate)
                    // Assumption: The DB has a row with stage='beginner' and next_stage='intermediate' specifying what needs to be done.
                    const intermediateReq = getReq('beginner', 'intermediate');
                    if (intermediateReq && !milestones.intermediate) {
                        if (beginnerCount >= intermediateReq.required_courses) {
                            milestones.intermediate = true;
                            events.push({
                                id: `advancement_intermediate_${course.date.getTime()}`,
                                type: 'stage_advancement',
                                timestamp: course.date.toISOString(),
                                dreyfus_stage: 'intermediate'
                            });
                        }
                    }

                    // Check Competent (From Intermediate -> Competent)
                    const competentReq = getReq('intermediate', 'competent');
                    if (competentReq && !milestones.competent) {
                        if (intermediateCount >= competentReq.required_courses) {
                            milestones.competent = true;
                            events.push({
                                id: `advancement_competent_${course.date.getTime()}`,
                                type: 'stage_advancement',
                                timestamp: course.date.toISOString(),
                                dreyfus_stage: 'competent'
                            });
                        }
                    }

                    // Check Proficient (From Competent -> Proficient)
                    const proficientReq = getReq('competent', 'proficient');
                    if (proficientReq && !milestones.proficient) {
                        if (competentCount >= proficientReq.required_courses) {
                            milestones.proficient = true;
                            events.push({
                                id: `advancement_proficient_${course.date.getTime()}`,
                                type: 'stage_advancement',
                                timestamp: course.date.toISOString(),
                                dreyfus_stage: 'proficient'
                            });
                        }
                    }

                    // Check Expert (From Proficient -> Expert)
                    const expertReq = getReq('proficient', 'expert');
                    if (expertReq && !milestones.expert) {
                        if (proficientCount >= expertReq.required_courses) {
                            milestones.expert = true;
                            events.push({
                                id: `advancement_expert_${course.date.getTime()}`,
                                type: 'stage_advancement',
                                timestamp: course.date.toISOString(),
                                dreyfus_stage: 'expert'
                            });
                        }
                    }
                }

            } catch (e) {
                console.error("Error calculating stage history", e)
            }
        }

        // 6. Sort & Filter by Date Range
        // Sort based on sortBy filter
        if (filters.sortBy === 'oldest') {
            events.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
        } else {
            // Default: Newest first
            events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        }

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
        // 1. Total Learning Time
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

        // 3. Streak Calculation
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

            const today = startOfDay(new Date())

            const latest = parseISO(uniqueDates[0])
            const diffFromToday = differenceInDays(today, latest)

            if (diffFromToday <= 1) {
                currentStreak = 1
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

        // 4. Dreyfus Stage Info & Last Progression
        // Fetch full table or latest history? 
        // We need 'current_stage' and 'updated_at' from dreyfus_progression potentially.
        const { data: dreyfusData } = await client
            .from('dreyfus_progression')
            .select('current_stage, updated_at')
            .eq('user_id', userId)
            .single()

        // 5. Certificates Count
        const { count: certCount } = await client
            .from('certificates')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', userId)
            .is('deleted_at', null)

        // 6. Assessments Passed Count
        const { data: attempts } = await client
            .from('student_assessment_attempts')
            .select(`
                score,
                status,
                assessments (passing_score)
            `)
            .eq('user_id', userId)
            .in('status', ['submitted', 'graded'])

        let assessmentsPassed = 0
        attempts?.forEach((attempt: any) => {
            const score = attempt.score || 0
            const passing = attempt.assessments?.passing_score || 70 // Default 70 if not set
            if (score >= passing) {
                assessmentsPassed++
            }
        })

        return {
            data: {
                total_time_seconds: totalTime,
                total_modules_completed: completedModules || 0,
                total_courses_completed: completedCourses || 0,
                current_streak_days: currentStreak,
                last_learning_date: lastLearningDate,
                current_dreyfus_stage: (dreyfusData?.current_stage as DreyfusStage) || 'beginner',
                total_certificates_earned: certCount || 0,
                total_assessments_passed: assessmentsPassed,
                last_progression_date: dreyfusData?.updated_at || null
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
