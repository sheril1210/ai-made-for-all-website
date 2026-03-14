'use server';

import { getQAActivitySummary, getQAActivityTimeline, getModerationNotices } from '@/lib/db/qa';
import { createSessionClient } from '@/lib/supabase/server';

/**
 * Story 7.7: Server action to get child Q&A activity summary
 */
export async function getChildQAActivitySummary(childId: string) {
    const supabase = createSessionClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error('Unauthorized');
    }

    // Verify parent-child link (security check)
    const { data: link, error: linkError } = await supabase
        .from('parent_child_links')
        .select('id')
        .eq('parent_id', user.id)
        .eq('child_id', childId)
        .is('deleted_at', null)
        .single();

    if (linkError || !link) {
        throw new Error('Unauthorized: Child not linked to parent');
    }

    return getQAActivitySummary(childId);
}

/**
 * Story 7.7: Server action to get child Q&A activity timeline
 */
export async function getChildQAActivityTimeline(childId: string, limit: number = 10) {
    const supabase = createSessionClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error('Unauthorized');
    }

    // Verify parent-child link
    const { data: link, error: linkError } = await supabase
        .from('parent_child_links')
        .select('id')
        .eq('parent_id', user.id)
        .eq('child_id', childId)
        .is('deleted_at', null)
        .single();

    if (linkError || !link) {
        throw new Error('Unauthorized: Child not linked to parent');
    }

    return getQAActivityTimeline(childId, limit);
}

/**
 * Story 7.7: Server action to get child moderation notices
 */
export async function getChildModerationNotices(childId: string) {
    const supabase = createSessionClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error('Unauthorized');
    }

    // Verify parent-child link
    const { data: link, error: linkError } = await supabase
        .from('parent_child_links')
        .select('id')
        .eq('parent_id', user.id)
        .eq('child_id', childId)
        .is('deleted_at', null)
        .single();

    if (linkError || !link) {
        throw new Error('Unauthorized: Child not linked to parent');
    }

    return getModerationNotices(childId);
}
