export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { createRouteHandlerClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { getLearningHistory } from '@/lib/db/history'
export async function GET(request: Request) {
    try {
        const cookieStore = cookies()
        const supabase = createRouteHandlerClient(cookieStore)
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) {
            return new NextResponse('Unauthorized', { status: 401 })
        }
        const { searchParams } = new URL(request.url)
        const dateRange = searchParams.get('dateRange') as any || 'all'
        // We can pass dateRange if we want, or implement filtering on client.
        // For now, let's fetch all and let client filter if needed, or pass it down.
        const { data, error } = await getLearningHistory(session.user.id, {
            dateRange
        }, supabase)
        if (error) {
            return new NextResponse(error.message, { status: 500 })
        }
        return NextResponse.json(data)
    } catch (error) {
        console.error('Error in learning history route:', error)
        return new NextResponse('Internal Server Error', { status: 500 })
    }
}
