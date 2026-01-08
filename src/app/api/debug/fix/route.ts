
import { createServerClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { forceMarkViewed } from '@/scripts/force-view';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const supabase = createServerClient(cookies());
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // URL: /api/debug/fix?moduleSlug=...&courseSlug=...
    const { searchParams } = new URL(request.url);
    const moduleSlug = searchParams.get('moduleSlug');
    const courseSlug = searchParams.get('courseSlug');

    if (!moduleSlug || !courseSlug) return NextResponse.json({ error: 'Missing params' }, { status: 400 });

    await forceMarkViewed(user.id, moduleSlug, courseSlug);

    return NextResponse.json({ success: true, message: 'Fixed!' });
}
