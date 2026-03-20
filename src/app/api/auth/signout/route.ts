export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { createRouteHandlerClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { authLogger } from '@/lib/logger';
export async function POST(request: Request) {
    const cookieStore = await cookies();
    const supabase = createRouteHandlerClient(cookieStore);
    // Check if session exists first
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
        const userId = session.user.id;
        await supabase.auth.signOut();
        authLogger.logout(userId);
    }
    // Redirect to home page or login page
    const url = new URL(request.url);
    return NextResponse.redirect(new URL('/login', url.origin), {
        status: 302,
    });
}
