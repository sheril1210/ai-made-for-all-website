import { createAdminClient } from '@/lib/supabase/server';
import { notifyQuestionModeration } from '@/lib/services/notificationService';

/**
 * Trigger notifications for a new question pending moderation.
 * Finds all teachers associated with the course (creator + sharers)
 * and notifies them. Falls back to all admins if no teachers found.
 */
export async function triggerQuestionNotifications(
    courseId: string,
    courseTitle?: string
): Promise<void> {
    const supabase = createAdminClient();

    try {
        // 1. Fetch course info if title not provided
        let finalTitle = courseTitle;
        let creatorId: string | undefined;

        if (!finalTitle || !creatorId) {
            const { data: course } = await supabase
                .from('courses')
                .select('title, created_by')
                .eq('id', courseId)
                .single();

            if (course) {
                finalTitle = finalTitle || course.title;
                creatorId = course.created_by;
            }
        }

        // 2. Get teachers who shared this course
        const { data: sharedEntries } = await supabase
            .from('teacher_shared_courses')
            .select('shared_by')
            .eq('course_id', courseId)
            .is('deleted_at', null);

        const sharerIds = (sharedEntries || []).map((s) => s.shared_by);

        // 3. Combine and unique candidate IDs
        const candidateIds = Array.from(
            new Set([creatorId, ...sharerIds].filter(Boolean) as string[])
        );
        console.log(`[QA Notification] Course ${courseId}: Candidates:`, candidateIds);

        let finalTeacherIds: string[] = [];

        if (candidateIds.length > 0) {
            // Verify they are still active teachers/admins
            const { data: verifiedTeachers } = await supabase
                .from('profile_roles')
                .select('user_id, roles!inner(name)')
                .is('deleted_at', null)
                .in('user_id', candidateIds)
                .in('roles.name', ['teacher', 'admin']);

            finalTeacherIds = (verifiedTeachers || []).map((t) => t.user_id);
            console.log(`[QA Notification] Verified:`, finalTeacherIds);
        }

        // 4. If no targeted teachers found, notify all teachers/admins as fallback
        if (finalTeacherIds.length === 0) {
            console.log(`[QA Notification] No targeted teachers, falling back to all active teachers/admins`);
            const { data: educators } = await supabase
                .from('profile_roles')
                .select('user_id, roles!inner(name)')
                .is('deleted_at', null)
                .in('roles.name', ['teacher', 'admin']);

            if (educators) {
                finalTeacherIds = educators.map((e) => e.user_id);
                console.log(`[QA Notification] Educators notified:`, finalTeacherIds);
            }
        }

        // 5. Unique IDs and trigger notifications
        const uniqueTeacherIds = Array.from(new Set(finalTeacherIds));
        const notificationLink = `/teacher/qa-moderation?courseId=${courseId}`;

        console.log(`[QA Notification] Sending to ${uniqueTeacherIds.length} users`);

        await Promise.allSettled(
            uniqueTeacherIds.map((teacherId) =>
                notifyQuestionModeration(teacherId, finalTitle || 'Course', notificationLink)
            )
        );
    } catch (error) {
        console.error('Failed to trigger Q&A notifications:', error);
        // Suppress error to avoid breaking the question creation flow
    }
}
