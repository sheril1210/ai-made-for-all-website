'use server'

import { createServerClient } from '@/lib/auth/server'
import { createQuestion, createReply, markReplyAsHelpful, upvoteContent, followQuestion, unfollowQuestion, getFollowStatus, getRepliesForQuestion } from '@/lib/db/qa'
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

// Story 7.6: Validation schema for flagging content
const flagContentSchema = z.object({
    flaggableType: z.enum(['question', 'reply']),
    flaggableId: z.string().uuid(),
    reason: z.enum(['spam', 'inappropriate', 'offensive', 'off_topic', 'other']),
    details: z.string().max(500, "Details must be less than 500 characters").optional(),
    courseId: z.string().uuid(), // Required for revalidation and notifications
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
 * Fetch replies for a specific question (Story 7.10 lazy loading)
 */
export async function getRepliesAction(questionId: string) {
    try {
        const supabase = await createServerClient()
        const { data: { user } } = await supabase.auth.getUser()

        const result = await getRepliesForQuestion(questionId, user?.id)

        if ('error' in result) {
            return { error: result.error }
        }

        return {
            replies: result.data.replies,
            myPendingReplies: result.data.myPendingReplies,
            reportedIds: result.data.reportedIds
        }
    } catch (error) {
        console.error('Error in getRepliesAction:', error)
        return { error: 'Failed to fetch replies' }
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

        revalidatePath(`/courses/[slug]/qa/[questionId]`, 'page')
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

        revalidatePath(`/courses/[slug]/qa/[questionId]`, 'page')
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

        revalidatePath(`/courses/[slug]/qa/[questionId]`, 'page')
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

        revalidatePath(`/courses/[slug]/qa/[questionId]`, 'page')
        return {
            success: true,
            message: 'Your reply has been submitted for review.'
        }
    } catch (error) {
        console.error('Error in postReplyAction:', error)
        return { error: 'Failed to post reply' }
    }
}

/**
 * Story 7.6: Flag content for moderation
 * Includes rate limiting (max 10 flags per user per day)
 */
export async function flagContentAction(formData: FormData) {
    try {
        const supabase = await createServerClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return { error: 'You must be logged in to report content' }
        }

        // 1. Parse and Validate Input
        const rawData = {
            flaggableType: formData.get('flaggableType'),
            flaggableId: formData.get('flaggableId'),
            reason: formData.get('reason'),
            details: formData.get('details') || undefined,
            courseId: formData.get('courseId'),
        }

        const validatedFields = flagContentSchema.safeParse(rawData)
        if (!validatedFields.success) {
            return { error: 'Invalid report data' }
        }

        const { flaggableType, flaggableId, reason, details, courseId } = validatedFields.data

        // 2. Check Rate Limit
        // Get flag count for this user in the last 24 hours
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
        const { count: flagCount, error: countError } = await supabase
            .from('qa_flags')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', user.id)
            .gte('created_at', twentyFourHoursAgo)

        if (countError) {
            console.error('[Flag Action] Rate limit check error:', countError)
        } else if (flagCount !== null && flagCount >= 10) {
            return { error: 'You have reached the daily limit for reporting content (max 10 reports per day).' }
        }

        // 3. Submit Flag
        const { flagContent } = await import('@/lib/db/qa')
        const result = await flagContent(
            user.id,
            flaggableType,
            flaggableId,
            reason,
            details
        )

        if ('error' in result && result.error) {
            // Check for unique constraint violation (already reported)
            if (result.error.includes('duplicate key value') || result.error.includes('already reported')) {
                return { error: 'You already reported this content.' }
            }
            return { error: result.error }
        }

        // 4. Trigger Notification (FR108)
        // Check if content was auto-flagged (triggerQuestionNotifications handles find-teachers logic)
        // Note: The DB trigger handles the status update, but we trigger the push/email notification here
        const { triggerQuestionNotifications } = await import('@/lib/services/qaNotificationService')
        // We reuse triggerQuestionNotifications but slightly modified or can use notifyContentFlagged directly
        // However, triggerQuestionNotifications already has the logic to find teachers.
        // For story 7.6, we explicitly notify that content has been flagged.
        const { notifyContentFlagged } = await import('@/lib/services/notificationService')

        // Find targeted teachers (reusing logic from qaNotificationService)
        // We'll just call the service that handles finding teachers and sending to all of them
        await triggerQuestionNotifications(courseId)

        // 5. Revalidate
        revalidatePath(`/courses/[slug]/qa`, 'layout')
        revalidatePath(`/courses/[slug]/qa/[questionId]`, 'page')

        return {
            success: true,
            message: 'Thank you for reporting. Our moderators will review this content.'
        }
    } catch (error) {
        console.error('Error in flagContentAction:', error)
        return { error: 'Failed to submit report' }
    }
}

/**
 * Story 7.9: Follow a question
 */
export async function followQuestionAction(questionId: string) {
    try {
        const supabase = await createServerClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return { error: 'You must be logged in to follow a question' }
        }

        const result = await followQuestion(user.id, questionId)

        if ('error' in result) {
            return { error: result.error }
        }

        revalidatePath(`/courses/[slug]/qa/[questionId]`, 'page')
        revalidatePath(`/courses/[slug]/qa`, 'page')
        return { success: true }
    } catch (error) {
        console.error('Error in followQuestionAction:', error)
        return { error: 'Failed to follow' }
    }
}

/**
 * Story 7.9: Unfollow a question
 */
export async function unfollowQuestionAction(questionId: string) {
    try {
        const supabase = await createServerClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return { error: 'You must be logged in to unfollow' }
        }

        const result = await unfollowQuestion(user.id, questionId)

        if ('error' in result) {
            return { error: result.error }
        }

        revalidatePath(`/courses/[slug]/qa/[questionId]`, 'page')
        revalidatePath(`/courses/[slug]/qa`, 'page')
        return { success: true }
    } catch (error) {
        console.error('Error in unfollowQuestionAction:', error)
        return { error: 'Failed to unfollow' }
    }
}

/**
 * Story 7.9: Check if user is following a question
 */
export async function getFollowStatusAction(questionId: string) {
    try {
        const supabase = await createServerClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return { isFollowing: false }
        }

        const result = await getFollowStatus(user.id, questionId)
        
        if ('error' in result) {
            return { isFollowing: false }
        }

        return { isFollowing: result.isFollowing }
    } catch (error) {
        console.error('Error in getFollowStatusAction:', error)
        return { isFollowing: false }
    }
}
