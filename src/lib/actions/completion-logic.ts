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
            const certResult = await triggerCertificateGeneration(
                userId,
                courseId,
                new Date().toISOString()
            );

            if (certResult.success) {
                console.log(`[Completion Sync] Certificate generated successfully: ${certResult.certificateId}`);
            }

            // Notify Parent of Course Completion
            try {
                const { notifyParentsOfChildMilestone, notifyCourseCompleted } = await import('@/lib/services/notificationService');
                const { data: course } = await adminSupabase
                    .from('courses')
                    .select('title')
                    .eq('id', courseId)
                    .single();

                if (course) {
                    // 1. Notify Student
                    await notifyCourseCompleted(userId, course.title, `/courses/${courseId}`);

                    // 2. Notify Parent
                    await notifyParentsOfChildMilestone(userId, 'course_completed', {
                        courseTitle: course.title,
                        link: `/courses/${courseId}`
                    });
                }
            } catch (notifyError) {
                console.error('[Completion Sync] Failed to trigger course completion notifications:', notifyError);
            }
        }

        // 5. Check for Dreyfus Stage Advancement (Story 9.8)
        // This should run regardless of whether the specific course is complete, 
        // as an assessment pass in one course might trigger advancement for the user profile.
        try {
            const { data: courseData } = await adminSupabase
                .from('courses')
                .select('dreyfus_stage')
                .eq('id', courseId)
                .single();

            if (courseData) {
                const { updateProgressionAfterCompletion, calculateCurrentStage } = await import('@/lib/services/dreyfus-service');
                const { notifyStageAdvanced, notifyParentsOfChildMilestone } = await import('@/lib/services/notificationService');

                // Determine context - if the course is complete, it's a course-based update
                const updateType = isActuallyComplete ? 'course' : 'assessment';
                
                const hasAdvanced = await updateProgressionAfterCompletion(
                    userId,
                    updateType,
                    courseData.dreyfus_stage as any,
                    adminSupabase
                );

                if (hasAdvanced) {
                    const newStage = await calculateCurrentStage(userId, adminSupabase);
                    const formattedStage = newStage.charAt(0).toUpperCase() + newStage.slice(1);
                    
                    console.log(`[Completion Sync] User ${userId} advanced to ${formattedStage}! Sending notifications...`);

                    // 1. Notify Student (FR107) - Story 9.8 Requirement
                    await notifyStageAdvanced(userId, formattedStage, '/dashboard');

                    // 2. Notify Parent (FR106)
                    await notifyParentsOfChildMilestone(userId, 'stage_advanced', {
                        newStage: formattedStage,
                        link: `/dashboard/parent?childId=${userId}`
                    });
                }
            }
        } catch (progressionError) {
            console.error('[Completion Sync] Progress calculation or notification failed:', progressionError);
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
