export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { createRouteHandlerClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { getLearningStats } from '@/lib/db/history'
export async function GET(request: Request) {
    try {
        const cookieStore = cookies()
        const supabase = createRouteHandlerClient(cookieStore)
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) {
            return new NextResponse('Unauthorized', { status: 401 })
        }
        const { data, error } = await getLearningStats(session.user.id, supabase)
        if (error) {
            return new NextResponse(error.message, { status: 500 })
        }
        return NextResponse.json(data)
    } catch (error) {
        console.error('Error in learning stats route:', error)
        return new NextResponse('Internal Server Error', { status: 500 })
    }
}
