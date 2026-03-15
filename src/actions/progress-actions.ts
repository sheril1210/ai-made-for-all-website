'use server'

import { createServerClient, createAdminClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import {
    upsertModuleProgress,
    startLearningSession,
    endLearningSession,
    heartbeatLearningSession,
    updateProgressPercentage,
    markSupplementaryViewed
} from '@/lib/db/progress'
import { syncCompletionState } from '@/lib/actions/completion-logic'

export async function updateProgressAction(
    moduleId: string,
    courseId: string,
    percentage: number
) {
    try {
        const supabase = createServerClient(cookies())
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return { success: false, error: 'Unauthorized' }
        }

        // Ensure percentage is valid
        const validPercentage = Math.min(100, Math.max(0, Math.round(percentage)))

        // Use upsert to ensure record exists and course_id is set
        const { error } = await upsertModuleProgress({
            user_id: user.id,
            module_id: moduleId,
            course_id: courseId,
            progress_percentage: validPercentage,
            // Logic to set status if 100%
            status: validPercentage >= 100 ? 'completed' : 'in_progress'
        }, supabase)

        if (error) throw error

        // 3.5 Trigger completion sync if 100%
        if (validPercentage >= 100) {
            console.log(`[Progress Action] Module ${moduleId} reached 100%. Triggering completion sync...`);
            // We don't await this to keep the response fast, or we do await for reliability?
            // In completion-logic.ts, it says "We await for better reliability in the server action flow".
            // So let's await it.
            await syncCompletionState(user.id, courseId);
        }

        // Critical Fix: Only revalidate if we completed the module to avoid 
        // interrupting video playback with constant page refreshes.
        if (validPercentage >= 90) { // Revalidate when we cross the "unlock" threshold (90%)
            revalidatePath('/courses', 'layout')
        }

        return { success: true, error: null }
    } catch (error) {
        console.error('Error updating progress:', error)
        return { success: false, error: 'Failed to update progress' }
    }
}

export async function startSessionAction(moduleId: string) {
    try {
        const supabase = createServerClient(cookies())
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return { success: false, error: 'Unauthorized', sessionId: null }
        }

        const { sessionId, error } = await startLearningSession(
            user.id,
            moduleId,
            supabase
        )

        if (error) throw error

        return { success: true, error: null, sessionId }
    } catch (error) {
        console.error('Error starting session:', error)
        return { success: false, error: 'Failed to start session', sessionId: null }
    }
}

export async function endSessionAction(sessionId: string, durationSeconds: number) {
    try {
        const supabase = createServerClient(cookies())
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return { success: false, error: 'Unauthorized' }
        }

        const { success, error } = await endLearningSession(
            sessionId,
            durationSeconds,
            supabase
        )

        if (!success || error) throw error

        return { success: true, error: null }
    } catch (error) {
        console.error('Error ending session:', error)
        return { success: false, error: 'Failed to end session' }
    }
}
export async function heartbeatSessionAction(sessionId: string) {
    try {
        const supabase = createServerClient(cookies())
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return { success: false, error: 'Unauthorized' }
        }

        const { success, error } = await heartbeatLearningSession(
            sessionId,
            supabase
        )

        if (!success || error) throw error

        return { success: true, error: null }
    } catch (error) {
        console.error('Error sending heartbeat:', error)
        return { success: false, error: 'Failed to send heartbeat' }
    }
}

// ...

export async function markSupplementaryViewedAction(
    moduleId: string,
    courseId: string
) {
    console.log('[Debug] markSupplementaryViewedAction', { moduleId, courseId })
    try {
        const supabase = createServerClient(cookies())
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            console.log('[Debug] markSupplementaryViewedAction: Unauthorized')
            return { success: false, error: 'Unauthorized' }
        }

        const adminSupabase = createAdminClient()

        const { success, error } = await markSupplementaryViewed(
            user.id,
            moduleId,
            courseId,
            adminSupabase
        )

        if (error) throw error

        console.log('[Debug] markSupplementaryViewedAction: Success. Triggering completion sync...');
        await syncCompletionState(user.id, courseId);

        return { success: true, error: null }
    } catch (error) {
        console.error('Error marking supplementary viewed:', error)
        return { success: false, error: 'Failed to mark supplementary viewed' }
    }
}
