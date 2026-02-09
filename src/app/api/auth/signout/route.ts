import { createRouteHandlerClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    const cookieStore = await cookies();
    const supabase = createRouteHandlerClient(cookieStore);

    // Check if session exists first
    const { data: { session } } = await supabase.auth.getSession();

    if (session) {
        await supabase.auth.signOut();
    }

    // Redirect to home page or login page
    const url = new URL(request.url);
    return NextResponse.redirect(new URL('/login', url.origin), {
        status: 302,
    });
}
