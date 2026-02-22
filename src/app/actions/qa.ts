'use server'

import { createServerClient } from '@/lib/auth/server'
import { createQuestion, createReply, markReplyAsHelpful, upvoteContent } from '@/lib/db/qa'
import { triggerQuestionNotifications } from '@/lib/services/qaNotificationService'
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
    const profile = await getProfileForSelf(user.id, supabase)
    if (!profile) {
        console.error('Profile not found for user:', user.id)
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

    // 5. Trigger Notifications
    // Notify targeted teachers/moderators (Course creator + instructors who shared the course)
    // This is handled by a shared service
    await triggerQuestionNotifications(courseId)

    // 6. Revalidate UI
    revalidatePath(`/courses/${courseId}/qa`)

    return {
        success: true,
        message: 'Your question has been submitted for review. It will appear shortly after moderation.'
    }
}

/**
 * Get questions for a course with pagination and filtering
 */
export async function getQuestionsAction(
    courseId: string,
    options: {
        page?: number
        limit?: number
        filter?: 'all' | 'answered' | 'unanswered'
        sort?: 'recent' | 'upvotes' | 'replies'
        search?: string
    } = {}
) {
    try {
        const supabase = await createServerClient()
        const { data: { user } } = await supabase.auth.getUser()

        const { getQuestionsForCourse } = await import('@/lib/db/qa')
        const result = await getQuestionsForCourse(courseId, {
            ...options,
            userId: user?.id
        })

        if ('error' in result) {
            return { error: result.error }
        }

        return {
            questions: result.data,
            total: result.total,
            page: result.page,
            limit: result.limit,
            pages: result.pages,
        }
    } catch (error) {
        console.error('Error in getQuestionsAction:', error)
        return { error: 'Failed to fetch questions' }
    }
}

/**
 * Upvote a question
 */
export async function upvoteQuestionAction(questionId: string) {
    try {
        const supabase = await createServerClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return { error: 'You must be logged in to upvote' }
        }

        const result = await upvoteContent(user.id, 'question', questionId)

        if ('error' in result) {
            return { error: result.error }
        }

        revalidatePath(`/courses/[slug]/qa/${questionId}`, 'page')
        return { success: true }
    } catch (error) {
        console.error('Error in upvoteQuestionAction:', error)
        return { error: 'Failed to upvote' }
    }
}

/**
 * Upvote a reply
 */
export async function upvoteReplyAction(replyId: string, questionId: string) {
    try {
        const supabase = await createServerClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return { error: 'You must be logged in to upvote' }
        }

        const result = await upvoteContent(user.id, 'reply', replyId)

        if ('error' in result) {
            return { error: result.error }
        }

        revalidatePath(`/courses/[slug]/qa/${questionId}`, 'page')
        return { success: true }
    } catch (error) {
        console.error('Error in upvoteReplyAction:', error)
        return { error: 'Failed to upvote' }
    }
}

/**
 * Mark a reply as helpful
 */
export async function markReplyAsHelpfulAction(replyId: string, questionId: string) {
    try {
        const supabase = await createServerClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return { error: 'You must be logged in' }
        }

        const result = await markReplyAsHelpful(replyId, questionId)

        if ('error' in result) {
            return { error: result.error }
        }

        revalidatePath(`/courses/[slug]/qa/${questionId}`, 'page')
        return { success: true }
    } catch (error) {
        console.error('Error in markReplyAsHelpfulAction:', error)
        return { error: 'Failed to mark as helpful' }
    }
}

/**
 * Post a reply to a question
 */
export async function postReplyAction(questionId: string, body: string) {
    try {
        const supabase = await createServerClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return { error: 'You must be logged in to reply' }
        }

        const profile = await getProfileForSelf(user.id, supabase)
        if (!profile) {
            return { error: 'Profile not found' }
        }

        const result = await createReply(
            questionId,
            user.id,
            body,
            profile.age || 16
        )

        if ('error' in result) {
            return { error: result.error }
        }

        revalidatePath(`/courses/[slug]/qa/${questionId}`, 'page')
        return {
            success: true,
            message: 'Your reply has been submitted for review.'
        }
    } catch (error) {
        console.error('Error in postReplyAction:', error)
        return { error: 'Failed to post reply' }
    }
}
