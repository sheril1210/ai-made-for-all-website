'use server';

import { createSessionClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function toggleSaveCourse(courseId: string, slug: string) {
    const supabase = createSessionClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { success: false, message: 'You must be logged in to save courses.' };
    }

    try {
        // Check if already saved
        const { data: existing } = await supabase
            .from('saved_courses')
            .select('id')
            .eq('user_id', user.id)
            .eq('course_id', courseId)
            .single();

        if (existing) {
            // Remove from saved
            const { error } = await supabase
                .from('saved_courses')
                .delete()
                .eq('id', existing.id);

            if (error) throw error;

            revalidatePath(`/courses/${slug}`);
            return { success: true, message: 'Removed from saved courses.', isSaved: false };
        } else {
            // Add to saved
            const { error } = await supabase
                .from('saved_courses')
                .insert({
                    user_id: user.id,
                    course_id: courseId
                });

            if (error) throw error;

            revalidatePath(`/courses/${slug}`);
            return { success: true, message: 'Added to saved courses!', isSaved: true };
        }
    } catch (error: any) {
        console.error('Error toggling save course:', error);
        return { success: false, message: 'Failed to save course. Please try again.' };
    }
}

export async function getIsCourseSaved(courseId: string) {
    const supabase = createSessionClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return false;

    const { data } = await supabase
        .from('saved_courses')
        .select('id')
        .eq('user_id', user.id)
        .eq('course_id', courseId)
        .single();

    return !!data;
}
