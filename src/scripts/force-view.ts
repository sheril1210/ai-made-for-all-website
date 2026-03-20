
import { createAdminClient } from '@/lib/supabase/server';
import { getCourseBySlug } from '@/lib/db/courses';
import { getModuleBySlug } from '@/lib/db/modules';

export async function forceMarkViewed(userId: string, moduleSlug: string, courseSlug: string) {
    const supabase = createAdminClient();
    console.log(`Forcing view for User ${userId}, Module Slug ${moduleSlug}`);

    // Resolve IDs
    const { data: course } = await getCourseBySlug(courseSlug);
    if (!course) return console.error('Course not found');

    const { data: foundModule } = await getModuleBySlug(courseSlug, moduleSlug, supabase);
    if (!foundModule) return console.error('Module not found');

    const moduleId = foundModule.id;
    const courseId = course.id;

    // Check if progress exists
    const { data: existing } = await supabase
        .from('module_progress')
        .select('id')
        .eq('user_id', userId)
        .eq('module_id', moduleId)
        .single();

    if (existing) {
        const { error } = await supabase
            .from('module_progress')
            .update({ supplementary_viewed: true })
            .eq('id', existing.id);

        if (error) console.error('Update failed:', error);
        else console.log('Update SUCCESS');
    } else {
        const { error } = await supabase
            .from('module_progress')
            .insert({
                user_id: userId,
                module_id: moduleId,
                course_id: courseId,
                supplementary_viewed: true
            });

        if (error) console.error('Insert failed:', error);
        else console.log('Insert SUCCESS');
    }
}
