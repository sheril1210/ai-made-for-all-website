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

            // Story 9.3: Notify Parent of Course Completion
            try {
                const { notifyChildCourseCompleted } = await import('@/lib/services/notificationService');

                // Fetch student and course data for notification
                const { data: student } = await adminSupabase
                    .from('profiles')
                    .select('full_name')
                    .eq('id', userId)
                    .single();

                const { data: course } = await adminSupabase
                    .from('courses')
                    .select('title')
                    .eq('id', courseId)
                    .single();

                if (student && course) {
                    // Check if student is < 18 and has linked parents
                    const { data: studentData } = await adminSupabase
                        .from('students')
                        .select('age_group')
                        .eq('id', userId)
                        .single();

                    if (studentData && (studentData.age_group === '10-13' || studentData.age_group === '14-17')) {
                        const { data: parentLinks } = await adminSupabase
                            .from('parent_child_links')
                            .select('parent_id')
                            .eq('child_id', userId)
                            .eq('status', 'active')
                            .is('deleted_at', null);

                        if (parentLinks && parentLinks.length > 0) {
                            for (const link of parentLinks) {
                                await notifyChildCourseCompleted(
                                    link.parent_id,
                                    student.full_name || 'Student',
                                    course.title,
                                    `/dashboard/parent?childId=${userId}` // Direct to child's dashboard
                                );
                            }
                        }
                    }
                }
            } catch (notifyError) {
                console.error('[Completion Sync] Failed to trigger parent course completion notification:', notifyError);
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
