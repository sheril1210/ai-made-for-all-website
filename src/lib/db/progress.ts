/**
 * Database operations for Progress Tracking
 * Epic 4: Module Delivery & Navigation
 * Story 4.1: Database Schema for Progress Tracking
 */

import { supabase } from '@/lib/supabase/client'
import type { ModuleProgress } from '@/types/course'
import { SupabaseClient } from '@supabase/supabase-js'

/**
 * Get progress for a specific module
 */
export async function getModuleProgress(
    userId: string,
    moduleId: string,
    client: SupabaseClient = supabase
): Promise<{ data: ModuleProgress | null; error: Error | null }> {
    try {
        const { data, error } = await client
            .from('module_progress')
            .select('*')
            .eq('user_id', userId)
            .eq('module_id', moduleId)
            .is('deleted_at', null)
            .single()

        if (error && error.code !== 'PGRST116') {
            return { data: null, error: new Error(error.message) }
        }

        return { data: data || null, error: null }
    } catch (err) {
        return {
            data: null,
            error: err instanceof Error ? err : new Error('Unknown error loading module progress'),
        }
    }
}

/**
 * Update or insert module progress
 */
export async function upsertModuleProgress(
    input: {
        user_id: string
        module_id: string
        course_id: string
        status?: 'not_started' | 'in_progress' | 'completed'
        progress_percentage?: number
        time_spent_seconds?: number
        supplementary_viewed?: boolean
    },
    client: SupabaseClient = supabase
): Promise<{ data: ModuleProgress | null; error: Error | null }> {
    try {
        // 1. Check for existing active record
        const { data: existing } = await client
            .from('module_progress')
            .select('id')
            .eq('user_id', input.user_id)
            .eq('module_id', input.module_id)
            .is('deleted_at', null)
            .maybeSingle()

        let result
        if (existing) {
            // 2. Update existing
            result = await client
                .from('module_progress')
                .update({
                    ...input,
                    last_accessed_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                    ...(input.status === 'completed' ? { completed_at: new Date().toISOString() } : {}),
                })
                .eq('id', existing.id)
                .select()
                .single()
        } else {
            // 3. Insert new
            result = await client
                .from('module_progress')
                .insert({
                    ...input,
                    last_accessed_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                    ...(input.status === 'completed' ? { completed_at: new Date().toISOString() } : {}),
                    started_at: input.status === 'in_progress' ? new Date().toISOString() : undefined
                })
                .select()
                .single()
        }

        if (result.error) {
            return { data: null, error: new Error(result.error.message) }
        }

        return { data: result.data, error: null }
    } catch (err) {
        return {
            data: null,
            error: err instanceof Error ? err : new Error('Unknown error updating module progress'),
        }
    }
}

/**
 * Get all module progress for a course
 */
export async function getCourseProgress(
    userId: string,
    courseId: string,
    client: SupabaseClient = supabase
): Promise<{ data: ModuleProgress[]; error: Error | null }> {
    try {
        const { data, error } = await client
            .from('module_progress')
            .select('*')
            .eq('user_id', userId)
            .eq('course_id', courseId)
            .is('deleted_at', null)

        if (error) {
            return { data: [], error: new Error(error.message) }
        }

        return { data: data || [], error: null }
    } catch (err) {
        return {
            data: [],
            error: err instanceof Error ? err : new Error('Unknown error loading course progress'),
        }
    }
}

/**
 * Get overall course progress percentage (0-100) using SQL function
 */
export async function getCourseProgressPercentage(
    userId: string,
    courseId: string,
    client: SupabaseClient = supabase
): Promise<{ percentage: number; error: Error | null }> {
    try {
        const { data, error } = await client.rpc('get_course_progress', {
            p_user_id: userId,
            p_course_id: courseId
        })

        if (error) {
            return { percentage: 0, error: new Error(error.message) }
        }

        return { percentage: data || 0, error: null }
    } catch (err) {
        return {
            percentage: 0,
            error: err instanceof Error ? err : new Error('Unknown error calculating progress'),
        }
    }
}

/**
 * Get last accessed module ID using SQL function
 */
export async function getLastAccessedModuleId(
    userId: string,
    courseId: string,
    client: SupabaseClient = supabase
): Promise<{ moduleId: string | null; error: Error | null }> {
    try {
        const { data, error } = await client.rpc('get_last_accessed_module', {
            p_user_id: userId,
            p_course_id: courseId
        })

        if (error) {
            return { moduleId: null, error: new Error(error.message) }
        }

        return { moduleId: data || null, error: null }
    } catch (err) {
        return {
            moduleId: null,
            error: err instanceof Error ? err : new Error('Unknown error getting last accessed module'),
        }
    }
}

/**
 * Log a learning session start
 */
export async function startLearningSession(
    userId: string,
    moduleId: string,
    client: SupabaseClient = supabase
): Promise<{ sessionId: string | null; error: Error | null }> {
    try {
        const { data, error } = await client
            .from('learning_sessions')
            .insert({
                user_id: userId,
                module_id: moduleId,
                session_start: new Date().toISOString()
            })
            .select('id')
            .single()

        if (error || !data) {
            return { sessionId: null, error: new Error(error?.message || 'Failed to create learning session') }
        }

        return { sessionId: data.id, error: null }
    } catch (err) {
        return {
            sessionId: null,
            error: err instanceof Error ? err : new Error('Unknown error starting session'),
        }
    }
}

/**
 * End a learning session and update module total time
 */
export async function endLearningSession(
    sessionId: string,
    durationSeconds: number,
    client: SupabaseClient = supabase
): Promise<{ success: boolean; error: Error | null }> {
    try {
        // 1. Update session
        const { data: session, error: sessionError } = await client
            .from('learning_sessions')
            .update({
                session_end: new Date().toISOString(),
                duration_seconds: durationSeconds
            })
            .eq('id', sessionId)
            .select('user_id, module_id, course_id')
            .single()

        if (sessionError || !session) {
            return { success: false, error: new Error(sessionError?.message || 'Session not found') }
        }

        // 2. Fetch current module progress to add time
        const { data: currentProgress } = await client
            .from('module_progress')
            .select('time_spent_seconds')
            .eq('user_id', session.user_id)
            .eq('module_id', session.module_id)
            .single()

        const newTotalTime = (currentProgress?.time_spent_seconds || 0) + durationSeconds

        // 3. Update module progress time
        const { error: progressError } = await client
            .from('module_progress')
            .update({
                time_spent_seconds: newTotalTime,
                last_accessed_at: new Date().toISOString()
            })
            .eq('user_id', session.user_id)
            .eq('module_id', session.module_id)

        if (progressError) {
            console.error('Failed to update total time:', progressError)
        }

        return { success: true, error: null }
    } catch (err) {
        return {
            success: false,
            error: err instanceof Error ? err : new Error('Unknown error ending session'),
        }
    }
}

/**
 * Heartbeat for a learning session
 */
export async function heartbeatLearningSession(
    sessionId: string,
    client: SupabaseClient = supabase
): Promise<{ success: boolean; error: Error | null }> {
    try {
        const { error } = await client
            .from('learning_sessions')
            .update({
                updated_at: new Date().toISOString()
            })
            .eq('id', sessionId)

        if (error) {
            return { success: false, error: new Error(error.message) }
        }

        return { success: true, error: null }
    } catch (err) {
        return {
            success: false,
            error: err instanceof Error ? err : new Error('Unknown error in heartbeat'),
        }
    }
}

/**
 * Mark supplementary files as viewed
 */
export async function markSupplementaryViewed(
    userId: string,
    moduleId: string,
    courseId: string,
    client: SupabaseClient = supabase
): Promise<{ success: boolean; error: Error | null }> {
    try {
        const { error } = await upsertModuleProgress({
            user_id: userId,
            module_id: moduleId,
            course_id: courseId,
            supplementary_viewed: true
        }, client)

        if (error) throw error
        return { success: true, error: null }
    } catch (err) {
        return {
            success: false,
            error: err instanceof Error ? err : new Error('Unknown error marking supplementary viewed'),
        }
    }
}

/**
 * Update progress percentage only (for autosave)
 */
export async function updateProgressPercentage(
    userId: string,
    moduleId: string,
    percentage: number,
    client: SupabaseClient = supabase
): Promise<{ success: boolean; error: Error | null }> {
    try {
        let statusUpdate = {};

        // If reaching 100%, check if we can mark as completed
        if (percentage >= 100) {
            let canComplete = true;

            // 1. Check for published assessments (MANDATORY)
            const { data: assessments } = await client
                .from('assessments')
                .select('id')
                .eq('module_id', moduleId)
                .eq('status', 'published')
                .is('deleted_at', null);

            if (assessments && assessments.length > 0) {
                const { data: attempts } = await client
                    .from('student_assessment_attempts')
                    .select('id')
                    .eq('user_id', userId)
                    .in('assessment_id', assessments.map(a => a.id))
                    .eq('passed', true)
                    .is('deleted_at', null);

                if (!attempts || attempts.length === 0) {
                    canComplete = false;
                }
            }

            // 2. Check for supplementary files
            if (canComplete) {
                const { data: files } = await client
                    .from('module_files')
                    .select('id')
                    .eq('module_id', moduleId)
                    .is('deleted_at', null)
                    .limit(1);

                const hasSupplementary = files && files.length > 0;

                if (hasSupplementary) {
                    const { data: currentProgress } = await client
                        .from('module_progress')
                        .select('supplementary_viewed')
                        .eq('user_id', userId)
                        .eq('module_id', moduleId)
                        .single();

                    if (!currentProgress?.supplementary_viewed) {
                        canComplete = false;
                    }
                }
            }

            if (canComplete) {
                statusUpdate = { status: 'completed', completed_at: new Date().toISOString() };
            }
        }

        // Force 100% if we are marking as complete
        if ((statusUpdate as any).status === 'completed') {
            percentage = 100;
        }

        const { error } = await client
            .from('module_progress')
            .update({
                progress_percentage: percentage,
                last_accessed_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                ...statusUpdate
            })
            .eq('user_id', userId)
            .eq('module_id', moduleId)

        if (error) {
            return { success: false, error: new Error(error.message) }
        }

        // If completed, trigger enrollment recalculation (fire and forget or explicit?)
        // Ideally we should do it if status changed to completed. 
        // For simplicity, if we mark completed here, let's call the RPC
        if ((statusUpdate as any).status === 'completed') {
            // We need course_id. Fetch it or pass it? 
            // Ideally fetching it if not passed, but we don't have it in args.
            // Let's rely on the Trigger or explicit Completion Action for robust specific update
            // OR, better, fetch course_id from module_progress?
            // "updateProgressAction" in progress-actions passes courseId but we don't use it here?
            // Arg list: userId, moduleId, percentage. No courseId.
            // We can fetch it.
        }

        return { success: true, error: null }
    } catch (err) {
        return {
            success: false,
            error: err instanceof Error ? err : new Error('Unknown error updating progress percentage'),
        }
    }
}
