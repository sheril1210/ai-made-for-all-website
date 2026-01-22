'use server'

import { createServerClient, createAdminClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { getCourseBySlug } from '@/lib/db/courses'
import { getModuleBySlug, getModulesByCourseId, getRegionalContent, getModuleFiles } from '@/lib/db/modules'
import { isUserEnrolledInCourse, createEnrollment } from '@/lib/db/enrollments'
import { getModuleProgress, getCourseProgress, upsertModuleProgress, startLearningSession } from '@/lib/db/progress'
import { getAssessmentsByCourseId } from '@/lib/db/assessments'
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

        // 1. Get Course (User Client)
        const { data: course, error: courseError } = await getCourseBySlug(courseSlug)

        if (courseError || !course) {
            console.log('[Debug ModuleView] Course not found')
            return { data: null, error: 'Course not found', redirect: '/courses' }
        }

        // 2. Check Enrollment
        let { enrolled } = await isUserEnrolledInCourse(user.id, course.id, adminSupabase)

        if (!enrolled) {
            // Check if Admin to bypass enrollment requirement
            const { data: roles } = await supabase.rpc('get_user_roles', { user_id: user.id })
            const isAdmin = Array.isArray(roles) && roles.includes('admin')

            if (isAdmin) {
                console.log('[Debug ModuleView] User is Admin, bypassing enrollment check')
                enrolled = true
            }
        }

        if (!enrolled) {
            console.log('[Debug ModuleView] User not enrolled. Attempting Auto-Enrollment...')
            // Attempt to auto-enroll (JIT Enrollment) to fix synchronization issues
            const { data: newEnrollment, error: enrollError } = await createEnrollment({
                user_id: user.id,
                course_id: course.id
            }, supabase)

            if (newEnrollment && !enrollError) {
                console.log('[Debug ModuleView] Auto-enrollment successful.')
                enrolled = true
            } else {
                console.error('[Debug ModuleView] Auto-enrollment failed:', enrollError)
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

        const module = moduleRes.data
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

        if (!module) {
            console.log('[Debug ModuleView] Module not found (Admin Search)')
            return { data: null, error: 'Module not found', redirect: `/courses/${courseSlug}` }
        }
        if (!modules) return { data: null, error: 'Modules not found' }

        // 4. Get Progress (User Client)
        const { data: progressList } = await getCourseProgress(user.id, course.id, supabase)

        // 5. Determine Lock Status
        const currentIndex = modules.findIndex(m => m.id === module.id)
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
            getRegionalContent(module.id, userRegion, adminSupabase),
            getModuleFiles(module.id, adminSupabase)
        ])

        // 7. Initialize Progress
        let currentProgress = progressList.find(p => p.module_id === module.id) || null
        if (!isLocked) {
            // Note: upsertModuleProgress uses supabase client, which is strict on RLS (Users can update own).
            if (!currentProgress) {
                const { data: newProgress } = await upsertModuleProgress({
                    user_id: user.id,
                    module_id: module.id,
                    course_id: course.id,
                    status: 'in_progress',
                    progress_percentage: 0
                }, supabase)
                if (newProgress) currentProgress = newProgress
            }

            await startLearningSession(user.id, module.id, supabase)
        }

        return {
            data: {
                course,
                module,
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
                userId: user.id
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

        // 2. Get current progress
        const { data: currentProgress } = await getModuleProgress(user.id, moduleId, supabase)
        const supplementaryViewed = currentProgress?.supplementary_viewed || false

        // 3. Validate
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

        // 4. Recalculate and update course progress in enrollments
        // 4. Recalculate and update course progress in enrollments
        // STRICT CHECK: Verify total modules vs completed modules manually to prevent premature completion
        // Reuse adminSupabase from line 168

        const [modulesRes, progressRes] = await Promise.all([
            getModulesByCourseId(courseId, adminSupabase), // Get ALL modules
            getCourseProgress(user.id, courseId, supabase) // Get user progress
        ])

        const allModules = modulesRes.data || []
        const completedProgress = progressRes.data?.filter(p => p.status === 'completed') || []

        const totalModules = allModules.length
        const completedCount = completedProgress.length

        // ROBUST CHECK: Verify that EVERY active module has a corresponding completed progress record
        // This handles cases where counts might match but IDs don't (unlikely but safe) 
        // and crucially handles the premature completion if one count is wrong.
        const completedModuleIds = new Set(completedProgress.map(p => p.module_id))
        const isActuallyComplete = totalModules > 0 && allModules.every(m => completedModuleIds.has(m.id))

        let progressPercent = 0
        if (totalModules > 0) {
            // Use the verified count or simple math, but rely on isActuallyComplete for the status
            progressPercent = Math.round((completedCount / totalModules) * 100)
        }

        console.log(`[Progress Sync] Course ${courseId}:`)
        console.log(`- Total Modules: ${totalModules}`)
        console.log(`- Completed Count: ${completedCount}`)
        console.log(`- Is Actually Complete (ID Check): ${isActuallyComplete}`)

        await supabase
            .from('enrollments')
            .update({
                progress_percentage: progressPercent,
                last_accessed_at: new Date().toISOString(),
                ...(isActuallyComplete
                    ? { completed_at: new Date().toISOString(), status: 'completed' }
                    : { status: 'active', completed_at: null }) // Revert to active if not truly complete
            })
            .eq('user_id', user.id)
            .eq('course_id', courseId);

        return { success: true, error: null, status: 'completed' }
    } catch (error) {
        console.error('Error marking module complete:', error)
        return { success: false, error: error instanceof Error ? error.message : 'Failed to mark module as complete' }
    }
}
