'use server'

import { createServerClient } from '@/lib/auth/server'
import { createQuestion } from '@/lib/db/qa'
import { notifyQuestionModeration } from '@/lib/services/notificationService'
import { getProfileForSelf } from '@/lib/db/queries'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

// Define validation schema for the question
const postQuestionSchema = z.object({
    courseId: z.string().uuid(),
    title: z.string().min(5, "Title must be at least 5 characters").max(200, "Title must be less than 200 characters"),
    body: z.string().min(10, "Please provide more detail (at least 10 characters)").max(2000, "Body must be less than 2000 characters"),
    moduleId: z.string().uuid().optional().or(z.literal('')),
})

export type PostQuestionState = {
    errors?: {
        title?: string[]
        body?: string[]
        form?: string[]
    }
    message?: string
    success?: boolean
}

export async function postQuestion(prevState: PostQuestionState, formData: FormData): Promise<PostQuestionState> {
    const supabase = await createServerClient()

    // 1. Validate Auth
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return {
            message: 'You must be logged in to post a question.',
            errors: { form: ['Unauthorized'] }
        }
    }

    // 2. Validate Profile (for Age/Role)
    const profile = await getProfileForSelf(user.id)
    if (!profile) {
        return {
            message: 'User profile not found.',
            errors: { form: ['Profile error'] }
        }
    }

    // 3. Parse and Validate Input
    const rawData = {
        courseId: formData.get('courseId'),
        title: formData.get('title'),
        body: formData.get('body'),
        moduleId: formData.get('moduleId') || undefined,
    }

    const validatedFields = postQuestionSchema.safeParse(rawData)

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Please check your input.'
        }
    }

    const { courseId, title, body, moduleId } = validatedFields.data

    // 4. Create Question (Sanitization & DB Insert)
    // We use the existing DB service which handles sanitization
    const result = await createQuestion(
        courseId,
        user.id,
        title,
        body,
        moduleId === '' ? undefined : moduleId, // Handle empty string as undefined
        profile.age || 16
    )

    if ('error' in result) {
        return {
            message: typeof result.error === 'string' ? result.error : 'Failed to create question.',
            errors: { form: [typeof result.error === 'string' ? result.error : 'Database error'] }
        }
    }

    // 5. Trigger Notifications (Async - don't block response)
    // Notify teachers/moderators
    try {
        // Fetch course title for notification
        const { data: course } = await supabase.from('courses').select('title').eq('id', courseId).single()
        const courseTitle = course?.title || 'Course'

        // Find teachers for this course/module context? 
        // The `notifyQuestionModeration` function takes a `userId`. 
        // We need to find WHO to notify. 
        // For now, we'll notify all admins/teachers.
        // Optimization: Function `notifyQuestionModeration` should probably handle finding the teachers, 
        // but the current signature is `(teacherId, courseTitle, linkUrl)`.
        // So we need to find the teachers here or have a service method that does it.

        // Let's find teachers.
        const { data: teachers } = await supabase
            .from('profile_roles')
            .select('user_id, role:roles(name)')
            .eq('deleted_at', null)
            .in('role.name', ['teacher', 'admin'])
        // Note: This matches ANY teacher/admin in the system. 
        // Ideally we filter by course instructors if that relationship exists.
        // Assuming global moderation for now or simple role check.

        const teacherIds = teachers?.map(t => t.user_id) || []

        // Fire and forget notifications
        // We use Promise.allSettled to not fail the request if notifications fail
        await Promise.allSettled(teacherIds.map(teacherId =>
            notifyQuestionModeration(
                teacherId,
                courseTitle,
                `/moderation/qa?courseId=${courseId}` // Link to moderation queue
            )
        ))

    } catch (err) {
        console.error('Failed to trigger notifications', err)
        // Do not fail the request, just log
    }

    // 6. Revalidate UI
    revalidatePath(`/courses/${courseId}/qa`)

    return {
        success: true,
        message: 'Your question has been submitted for review. It will appear shortly after moderation.'
    }
}
