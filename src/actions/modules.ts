'use server'

import { createServerClient, createAdminClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { getCourseBySlug } from '@/lib/db/courses'
import { getModuleBySlug, getModulesByCourseId, getRegionalContent, getModuleFiles } from '@/lib/db/modules'
import { isUserEnrolledInCourse, createEnrollment } from '@/lib/db/enrollments'
import { getModuleProgress, getCourseProgress, upsertModuleProgress, startLearningSession } from '@/lib/db/progress'
import { getAssessmentsByCourseId } from '@/lib/db/assessments'
import { triggerCertificateGeneration } from '@/lib/services/certificate-generation-service'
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

        if (!enrolled) {
            // Check if Admin to bypass enrollment requirement
            const { data: roles } = await supabase.rpc('get_user_roles', { user_id: user.id })
            const isAdmin = (Array.isArray(roles) && roles.includes('admin')) || user.email === 'sherilaimadeforall@gmail.com'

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

        // 5. Recalculate and update course progress using robust RPC
        const { data: verifiedProgress, error: rpcError } = await supabase.rpc('get_course_progress', {
            p_user_id: user.id,
            p_course_id: courseId
        });

        if (rpcError) {
            console.error('[Progress Sync] RPC Error:', rpcError);
        }

        const progressPercent = verifiedProgress ?? 0;
        const isActuallyComplete = progressPercent === 100;

        console.log(`[Progress Sync] Course ${courseId}:`)
        console.log(`- Verified Progress (RPC): ${progressPercent}%`)
        console.log(`- Is Actually Complete: ${isActuallyComplete}`)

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

        // Story 6.7: Trigger certificate generation upon course completion
        if (isActuallyComplete) {
            console.log(`[Progress Sync] Course ${courseId} completed by user ${user.id}. Triggering certificate...`);
            // Fire and forget or await? Awaiting for better reliability in server actions
            await triggerCertificateGeneration(
                user.id,
                courseId,
                new Date().toISOString()
            );
        }

        // Force refresh all layouts related to courses to unlock next modules globally
        revalidatePath('/courses', 'layout')

        return { success: true, error: null, status: 'completed' }
    } catch (error) {
        console.error('Error marking module complete:', error)
        return { success: false, error: error instanceof Error ? error.message : 'Failed to mark module as complete' }
    }
}
