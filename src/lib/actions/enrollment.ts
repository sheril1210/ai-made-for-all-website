'use server'

import { cookies } from 'next/headers'
import { createServerClient } from '@/lib/supabase/server'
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

        // 1. Fetch data for validation
        const [
            { data: course, error: courseError },
            { data: student, error: studentError },
            { data: progression, error: progressionError }
        ] = await Promise.all([
            getCourseById(courseId, supabase),
            supabase.from('students').select('age_group').eq('id', userId).maybeSingle(),
            supabase.from('dreyfus_progression').select('current_stage').eq('user_id', userId).maybeSingle()
        ])

        if (courseError || !course) {
            return { success: false, message: 'Course not found.' }
        }

        // 2. Check if already enrolled
        const { enrolled, enrollment, error: enrollCheckError } = await isUserEnrolledInCourse(userId, courseId, supabase)
        if (enrollCheckError) {
            return { success: false, message: `Failed to check enrollment: ${enrollCheckError.message}` }
        }

        // 3. Check prerequisites
        const completedPrereqs = await hasCompletedPrerequisites(userId, courseId, supabase)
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

            // Fetch roles for admin/teacher bypass
            const { data: roles } = await supabase.rpc('get_user_roles', { user_id: userId })
            const isStaff = (Array.isArray(roles) && (roles.includes('admin') || roles.includes('teacher'))) ||
                session.user.email === 'sherilaimadeforall@gmail.com';

            if (!isStaff && userLevel < courseLevel) {
                // Fetch requirements for the course stage
                const { data: reqs } = await supabase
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
        const { error: createError } = await createEnrollment({ user_id: userId, course_id: courseId }, supabase)
        if (createError) {
            return { success: false, message: `Enrollment failed: ${createError.message}` }
        }

        // 6. Get first module for redirection
        const { data: firstModule } = await getFirstModuleForCourse(courseId, supabase)
        const redirectUrl = firstModule
            ? `/courses/${slug}/modules/${firstModule.slug}`
            : `/courses/${slug}`

        // 7. Placeholder for Analytics
        // TODO: Log enrollment analytics event

        revalidatePath(`/courses/${slug}`)
        return {
            success: true,
            message: enrolled ? "You're already enrolled!" : "Successfully enrolled!",
            redirectUrl,
            warnings
        }
    } catch (err) {
        console.error('Unexpected error in enrollInCourse:', err)
        return { success: false, message: 'An unexpected error occurred during enrollment. Please try again later.' }
    }
}
