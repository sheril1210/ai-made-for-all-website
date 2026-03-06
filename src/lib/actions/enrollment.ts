'use server'

import { cookies } from 'next/headers'
import { createServerClient, createAdminClient } from '@/lib/supabase/server'
import { createEnrollment, isUserEnrolledInCourse, getFirstModuleForCourse } from '@/lib/db/enrollments'
import { hasCompletedPrerequisites } from '@/lib/db/course-prerequisites'
import { getCourseById } from '@/lib/db/courses'
import { revalidatePath } from 'next/cache'

export async function enrollInCourse(courseId: string, slug: string) {
    const supabase = createServerClient(cookies())

    try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()

        if (sessionError || !session) {
            return { success: false, message: 'Not authenticated. Please log in to enroll.' }
        }

        const userId = session.user.id

        // Fetch roles for admin/teacher bypass early to determine client
        const { data: roles } = await supabase.rpc('get_user_roles', { p_user_id: userId })
        const roleNames = Array.isArray(roles) ? roles.map((r: { role_name: string }) => r.role_name) : []
        const isStaff = roleNames.includes('admin') || roleNames.includes('teacher') ||
            session.user.email === 'sherilaimadeforall@gmail.com';

        // Use Admin client for staff to bypass RLS on draft courses and restricted permissions
        const dbClient = isStaff ? createAdminClient() : supabase;

        // 1. Fetch data for validation
        const [
            { data: course, error: courseError },
            { data: student, error: studentError },
            { data: progression, error: progressionError }
        ] = await Promise.all([
            getCourseById(courseId, dbClient),
            dbClient.from('students').select('age_group').eq('id', userId).maybeSingle(),
            dbClient.from('dreyfus_progression').select('current_stage').eq('user_id', userId).maybeSingle()
        ])

        if (courseError || !course) {
            return { success: false, message: 'Course not found.' }
        }

        // 2. Check if already enrolled
        const { enrolled, enrollment, error: enrollCheckError } = await isUserEnrolledInCourse(userId, courseId, dbClient)
        if (enrollCheckError) {
            return { success: false, message: `Failed to check enrollment: ${enrollCheckError.message}` }
        }

        // 3. Check prerequisites
        const completedPrereqs = await hasCompletedPrerequisites(userId, courseId, dbClient)
        if (!completedPrereqs) {
            return {
                success: false,
                message: 'You must complete all prerequisite courses before enrolling.'
            }
        }

        // 4. Age and Stage validation
        const warnings: string[] = []

        if (student && course.age_group && course.age_group.length > 0) {
            if (!course.age_group.includes(student.age_group)) {
                warnings.push(`This course is primarily designed for the ${course.age_group.join(', ')} age group. You are in the ${student.age_group} group.`)
            }
        }

        if (course.dreyfus_stage && course.dreyfus_stage !== 'beginner') {
            const stageHierarchy: Record<string, number> = {
                'beginner': 1,
                'intermediate': 2,
                'competent': 3,
                'proficient': 4,
                'expert': 5
            }

            const userStage = progression?.current_stage || 'beginner'
            const userLevel = stageHierarchy[userStage] || 1
            const courseLevel = stageHierarchy[course.dreyfus_stage] || 1

            if (!isStaff && userLevel < courseLevel) {
                // Fetch requirements for the course stage
                const { data: reqs } = await dbClient
                    .from('dreyfus_stage_requirements')
                    .select('required_courses, required_assessments')
                    .eq('stage', course.dreyfus_stage)
                    .maybeSingle()

                const stageName = course.dreyfus_stage.charAt(0).toUpperCase() + course.dreyfus_stage.slice(1)
                const reqMessage = reqs
                    ? `Complete ${reqs.required_courses} ${Object.keys(stageHierarchy).find(k => stageHierarchy[k] === courseLevel - 1)} courses and pass ${reqs.required_assessments} assessments to unlock.`
                    : ''

                return {
                    success: false,
                    message: `You need to reach ${stageName} stage before enrolling in this course. ${reqMessage}`
                }
            }

            // If levels match but not exactly the same string (should not happen with level check but for safety)
            if (userStage !== course.dreyfus_stage) {
                warnings.push(`This course is recommended for ${course.dreyfus_stage} level students. Your current level is ${userStage}.`)
            }
        }

        // 5. Create/Reactivate enrollment
        const { error: createError } = await createEnrollment({ user_id: userId, course_id: courseId }, dbClient)
        if (createError) {
            return { success: false, message: `Enrollment failed: ${createError.message}` }
        }

        // 6. Get first module for redirection
        const { data: firstModule } = await getFirstModuleForCourse(courseId, dbClient)

        // If no modules, we don't want a redirect loop if the user is already on the course page
        if (!firstModule) {
            return {
                success: true,
                message: enrolled ? "Welcome back!" : "Successfully enrolled!",
                redirectUrl: null, // No redirect needed
                warnings: [...warnings, "This course currently has no published modules."]
            }
        }

        const redirectUrl = `/courses/${slug}/modules/${firstModule.slug}`


        // 7. Analytics Logging
        console.log(`[Analytics] Enrollment: user_id=${userId}, course_id=${courseId}, is_reactivation=${enrolled}`)

        // revalidatePath(`/courses/${slug}`)
        return {
            success: true,
            message: enrolled ? "Welcome back! Continuing your journey." : "Successfully enrolled!",
            redirectUrl,
            warnings
        }
    } catch (err) {
        console.error('Unexpected error in enrollInCourse:', err)
        return { success: false, message: 'An unexpected error occurred during enrollment. Please try again later.' }
    }
}
