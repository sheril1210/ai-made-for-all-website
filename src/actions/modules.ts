'use server'

import { createServerClient, createAdminClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { getCourseBySlug } from '@/lib/db/courses'
import { getModuleBySlug, getModulesByCourseId, getRegionalContent, getModuleFiles } from '@/lib/db/modules'
import { isUserEnrolledInCourse, createEnrollment } from '@/lib/db/enrollments'
import { getModuleProgress, getCourseProgress, upsertModuleProgress, startLearningSession } from '@/lib/db/progress'
import { getAssessmentsByCourseId } from '@/lib/db/assessments'
import { syncCompletionState } from '@/lib/actions/completion-logic'
import { isUserStaff } from '@/lib/auth-utils'
import type { Module, Course, RegionalContent, ModuleFile, ModuleProgress } from '@/types/course'
import type { Assessment } from '@/types/assessment'

export interface ModuleViewData {
    course: Course
    module: Module
    modules: Module[]
    assessments: Assessment[]
    progress: ModuleProgress[]
    currentProgress: ModuleProgress | null
    regionalContent: RegionalContent[]
    files: ModuleFile[]
    isEnrolled: boolean
    isLocked: boolean
    previousModule: Module | null
    nextModule: Module | null
    userId: string
    ageGroup?: '10-13' | '14-17' | '18-22'
}

export async function getModuleViewData(courseSlug: string, moduleSlug: string): Promise<{ data: ModuleViewData | null; error: string | null; redirect?: string }> {
    try {
        const supabase = createServerClient(cookies())
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            console.log('[Debug ModuleView] Unauthorized')
            return { data: null, error: 'Unauthorized', redirect: '/login' }
        }

        const adminSupabase = createAdminClient()

        // Fetch student profile to get age_group (sometimes metadata is stale)
        const { data: studentProfile } = await supabase
            .from('students')
            .select('age_group')
            .eq('id', user.id)
            .single()

        const ageGroup = studentProfile?.age_group || user.user_metadata?.age_group || '14-17'

        // 1. Get Course (User Client)
        const { data: course, error: courseError } = await getCourseBySlug(courseSlug)

        if (courseError || !course) {
            console.log('[Debug ModuleView] Course not found')
            return { data: null, error: 'Course not found', redirect: '/courses' }
        }

        // 2. Check Enrollment
        let { enrolled } = await isUserEnrolledInCourse(user.id, course.id, adminSupabase)

        // Standardized Staff/Admin check
        const isStaff = await isUserStaff(user.id, user.email, supabase)

        if (!enrolled && isStaff) {
            console.log('[Debug ModuleView] User is Staff, bypassing enrollment check')
            enrolled = true
        }

        if (!enrolled) {
            console.log('[Debug ModuleView] User not enrolled. Attempting JIT Auto-Enrollment...')
            // Use Admin Client for JIT Enrollment to ensure RLS bypass and success
            const { data: newEnrollment, error: enrollError } = await createEnrollment({
                user_id: user.id,
                course_id: course.id
            }, adminSupabase)

            if (newEnrollment && !enrollError) {
                console.log('[Debug ModuleView] JIT Enrollment successful.')
                enrolled = true
                revalidatePath(`/courses/${courseSlug}/modules`)
            } else {
                console.error('[Debug ModuleView] JIT Enrollment failed:', enrollError)
                return { data: null, error: 'Not enrolled', redirect: `/courses/${courseSlug}` }
            }
        }

        // 3. Get Module & Content (Admin Client)
        // Use Admin Client to bypass potential RLS issues with module visibility for ENROLLED users
        console.log('[Debug ModuleView] Fetching content using Admin Client...')

        const [moduleRes, modulesRes, assessmentsRes] = await Promise.all([
            getModuleBySlug(courseSlug, moduleSlug, adminSupabase),
            getModulesByCourseId(course.id, adminSupabase),
            getAssessmentsByCourseId(course.id, adminSupabase)
        ])

        const currentModule = moduleRes.data
        const modules = modulesRes.data
        const assessments = assessmentsRes.data || []

        console.log(`[Debug ModuleView] Course: ${course.title} (${course.id})`)
        console.log(`[Debug ModuleView] Modules found: ${modules?.length}`)
        console.log(`[Debug ModuleView] Assessments found: ${assessments.length}`)
        if (assessments.length > 0) {
            console.log('[Debug ModuleView] Assessment titles:', assessments.map(a => a.title).join(', '))
        } else {
            console.log('[Debug ModuleView] NO ASSESSMENTS FOUND. Check if they exist in DB with correct course_id.')
        }

        if (!currentModule) {
            console.log('[Debug ModuleView] Module not found (Admin Search)')
            return { data: null, error: 'Module not found', redirect: `/courses/${courseSlug}` }
        }
        if (!modules) return { data: null, error: 'Modules not found' }

        // 4. Get Progress (User Client) & Sync Enrollment status
        const { data: progressList } = await getCourseProgress(user.id, course.id, supabase)

        // SYNC enrollment status using robust RPC (Fixes stale 'completed' statuses)
        const { data: verifiedProgress } = await supabase.rpc('get_course_progress', {
            p_user_id: user.id,
            p_course_id: course.id
        });

        if (verifiedProgress !== null) {
            const isActuallyComplete = verifiedProgress === 100;
            const { data: currentEnrollment } = await supabase
                .from('enrollments')
                .select('status, progress_percentage')
                .eq('user_id', user.id)
                .eq('course_id', course.id)
                .single();

            // Only update if inconsistent
            if (currentEnrollment && (currentEnrollment.progress_percentage !== verifiedProgress || (isActuallyComplete && currentEnrollment.status !== 'completed') || (!isActuallyComplete && currentEnrollment.status === 'completed'))) {
                console.log(`[Sync] Correcting enrollment for course ${course.id}: ${currentEnrollment.progress_percentage}% -> ${verifiedProgress}%`);
                await supabase
                    .from('enrollments')
                    .update({
                        progress_percentage: verifiedProgress,
                        status: isActuallyComplete ? 'completed' : 'active',
                        completed_at: isActuallyComplete ? new Date().toISOString() : null,
                        updated_at: new Date().toISOString()
                    })
                    .eq('user_id', user.id)
                    .eq('course_id', course.id);
            }
        }

        // 5. Determine Lock Status
        const currentIndex = modules.findIndex(m => m.id === currentModule.id)
        let isLocked = false

        if (currentIndex > 0) {
            const prevModule = modules[currentIndex - 1]
            const prevProgress = progressList.find(p => p.module_id === prevModule.id)
            if (!prevProgress || prevProgress.status !== 'completed') {
                isLocked = true
            }
        }

        // 6. Get Content & Files (Admin Client)
        const userRegion = user.user_metadata?.region || 'Global'
        const [regionalRes, filesRes] = await Promise.all([
            getRegionalContent(currentModule.id, userRegion, adminSupabase),
            getModuleFiles(currentModule.id, adminSupabase)
        ])

        // 7. Initialize Progress
        let currentProgress = progressList.find(p => p.module_id === currentModule.id) || null
        if (!isLocked) {
            // Note: upsertModuleProgress uses supabase client, which is strict on RLS (Users can update own).
            if (!currentProgress) {
                const { data: newProgress } = await upsertModuleProgress({
                    user_id: user.id,
                    module_id: currentModule.id,
                    course_id: course.id,
                    status: 'in_progress',
                    progress_percentage: 0
                }, supabase)
                if (newProgress) currentProgress = newProgress
            }

            await startLearningSession(user.id, currentModule.id, supabase)
        }

        return {
            data: {
                course,
                module: currentModule,
                modules,
                assessments,
                progress: progressList,
                currentProgress,
                regionalContent: regionalRes.data || [],
                files: filesRes.data || [],
                isEnrolled: true,
                isLocked,
                previousModule: currentIndex > 0 ? modules[currentIndex - 1] : null,
                nextModule: currentIndex < modules.length - 1 ? modules[currentIndex + 1] : null,
                userId: user.id,
                ageGroup: ageGroup
            },
            error: null
        }

    } catch (error) {
        console.error('Error fetching module view data:', error)
        return { data: null, error: 'Internal Server Error' }
    }
}

export async function markModuleCompleteAction(userId: string, moduleId: string, courseId: string) {
    try {
        const supabase = createServerClient(cookies())
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return { success: false, error: 'Unauthorized' }
        }

        const adminSupabase = createAdminClient()

        // 1. Check if module has supplementary files
        const { data: files } = await getModuleFiles(moduleId, adminSupabase)
        // Filter out captions from "supplementary" requirement
        const supplementaryFiles = files?.filter(f => !f.file_url.endsWith('.vtt') && !f.file_url.endsWith('.srt')) || []

        const hasSupplementary = supplementaryFiles.length > 0

        // 2. Check for mandatory assessments
        const { data: assessments } = await adminSupabase
            .from('assessments')
            .select('id, title')
            .eq('module_id', moduleId)
            .eq('status', 'published')
            .is('deleted_at', null);

        if (assessments && assessments.length > 0) {
            const { data: attempts } = await adminSupabase
                .from('student_assessment_attempts')
                .select('passed')
                .eq('user_id', user.id)
                .in('assessment_id', assessments.map(a => a.id))
                .eq('passed', true)
                .is('deleted_at', null);

            if (!attempts || attempts.length === 0) {
                return {
                    success: true,
                    status: 'in_progress',
                    message: `Please pass the assessment "${assessments[0].title}" to complete this module.`
                }
            }
        }

        // 3. Get current progress
        const { data: currentProgress } = await getModuleProgress(user.id, moduleId, supabase)
        const supplementaryViewed = currentProgress?.supplementary_viewed || false

        // 4. Validate supplementary
        if (hasSupplementary && !supplementaryViewed) {
            return {
                success: true, // Action succeeded (check performed), but status is not completed
                status: 'in_progress',
                message: 'Please review supplementary materials to complete this module'
            }
        }

        const { error } = await upsertModuleProgress({
            user_id: user.id, // Securely use session user ID
            module_id: moduleId,
            course_id: courseId,
            status: 'completed',
            progress_percentage: 100
        }, supabase)

        if (error) throw error

        // 5. Shared logic to recalculate progress, check assessments, update enrollment and trigger certificates
        await syncCompletionState(user.id, courseId);

        return { success: true, error: null, status: 'completed' }
    } catch (error) {
        console.error('Error marking module complete:', error)
        return { success: false, error: error instanceof Error ? error.message : 'Failed to mark module as complete' }
    }
}
