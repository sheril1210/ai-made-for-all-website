'use server'

import { createAdminClient } from '@/lib/supabase/server'
import { checkCourseAssessmentsPassed } from '@/lib/db/assessments'
import { triggerCertificateGeneration } from '@/lib/services/certificate-generation-service'
import { revalidatePath } from 'next/cache'

/**
 * Shared logic to synchronize course completion state and trigger certificates.
 * Called when a module is marked complete or an assessment is passed.
 */
export async function syncCompletionState(userId: string, courseId: string) {
    console.log(`[Completion Sync] Starting sync for User: ${userId}, Course: ${courseId}`);

    try {
        const adminSupabase = createAdminClient()

        // 1. Recalculate and update course progress using robust RPC
        const { data: verifiedProgress, error: rpcError } = await adminSupabase.rpc('get_course_progress', {
            p_user_id: userId,
            p_course_id: courseId
        });

        if (rpcError) {
            console.error('[Completion Sync] RPC Error:', rpcError);
        }

        console.log(`[Completion Sync] Verified Progress for course ${courseId}: ${verifiedProgress}%`);
        const progressPercent = verifiedProgress ?? 0;

        // 2. Check if all assessments are passed
        const { passedAll } = await checkCourseAssessmentsPassed(courseId, userId, adminSupabase);

        // A course is ONLY 'completed' if progress is 100% AND all assessments are passed
        const isActuallyComplete = progressPercent === 100 && passedAll;

        console.log(`[Completion Sync] Course ${courseId} for User ${userId}:`);
        console.log(`- Progress: ${progressPercent}%`);
        console.log(`- Assessments Passed: ${passedAll}`);
        console.log(`- Is Actually Complete: ${isActuallyComplete}`);

        // 3. Update enrollment record
        const { error: updateError } = await adminSupabase
            .from('enrollments')
            .update({
                progress_percentage: progressPercent,
                last_accessed_at: new Date().toISOString(),
                ...(isActuallyComplete
                    ? { completed_at: new Date().toISOString(), status: 'completed' }
                    : { status: 'active', completed_at: null }) // Revert to active if not truly complete
            })
            .eq('user_id', userId)
            .eq('course_id', courseId);

        if (updateError) {
            console.error('[Completion Sync] Update Error:', updateError);
        }

        // 4. Trigger certificate generation upon course completion
        if (isActuallyComplete) {
            console.log(`[Completion Sync] Course ${courseId} completed by user ${userId}. Triggering certificate...`);
            // We await for better reliability in the server action flow
            const certResult = await triggerCertificateGeneration(
                userId,
                courseId,
                new Date().toISOString()
            );

            if (certResult.success) {
                console.log(`[Completion Sync] Certificate generated successfully: ${certResult.certificateId}`);
            } else {
                console.warn(`[Completion Sync] Certificate generation skipped/failed: ${certResult.error}`);
            }

            // Story 9.3: Notify Parent of Course Completion & Stage Advancement
            try {
                const { notifyParentsOfChildMilestone } = await import('@/lib/services/notificationService');

                // 1. Notify Course Completion
                const { data: course } = await adminSupabase
                    .from('courses')
                    .select('title')
                    .eq('id', courseId)
                    .single();

                if (course) {
                    await notifyParentsOfChildMilestone(userId, 'course_completed', {
                        courseTitle: course.title
                    });
                }

                // 2. Refresh Dreyfus Progression & Notify if Stage Advanced
                const { data: courseData } = await adminSupabase
                    .from('courses')
                    .select('dreyfus_stage')
                    .eq('id', courseId)
                    .single();

                if (courseData) {
                    const { updateProgressionAfterCompletion, calculateCurrentStage } = await import('@/lib/services/dreyfus-service');
                    const hasAdvanced = await updateProgressionAfterCompletion(
                        userId,
                        'course',
                        courseData.dreyfus_stage as any
                    );

                    if (hasAdvanced) {
                        const newStage = await calculateCurrentStage(userId);
                        const formattedStage = newStage.charAt(0).toUpperCase() + newStage.slice(1);
                        
                        // Notify Parent
                        await notifyParentsOfChildMilestone(userId, 'stage_advanced', {
                            newStage: formattedStage
                        });

                        // Notify Student (FR107)
                        const { notifyStageAdvanced } = await import('@/lib/services/notificationService');
                        await notifyStageAdvanced(userId, formattedStage, '/dashboard');
                    }
                }
            } catch (notifyError) {
                console.error('[Completion Sync] Failed to trigger parent notifications:', notifyError);
            }
        }

        // 5. Revalidate paths to update UI
        revalidatePath('/courses', 'layout')
        revalidatePath('/dashboard', 'layout')
        // Revalidate specific course pages if possible (slug unknown here, but layout helps)

        return { success: true };
    } catch (error) {
        console.error('[Completion Sync] Unexpected error:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
}
