export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { createRouteHandlerClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
export async function POST() {
    const supabase = createRouteHandlerClient(cookies())
    try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
        // Check if user is admin
        const { data: roleData } = await supabase
            .from('profile_roles')
            .select('roles!inner(name)')
            .eq('user_id', session.user.id)
            .in('roles.name', ['admin'])
            .is('deleted_at', null)
        const isAdmin = (roleData && roleData.length > 0) ||
            session.user.email === 'admin@gmail.com' ||
            session.user.email === 'sherilaimadeforall@gmail.com'
        if (!isAdmin) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }
        const buckets = ['course-thumbnails', 'module-images', 'course-videos', 'course-documents']
        const results = []
        for (const bucketName of buckets) {
            const { data: bucket, error: checkError } = await supabase.storage.getBucket(bucketName)
            if (checkError && checkError.message.includes('not found')) {
                const { error: createError } = await supabase.storage.createBucket(bucketName, {
                    public: true,
                    fileSizeLimit: bucketName === 'course-videos' ? 500 * 1024 * 1024 : 10 * 1024 * 1024
                })
                results.push({
                    bucket: bucketName,
                    status: createError ? 'error' : 'created',
                    error: createError?.message
                })
            } else {
                results.push({
                    bucket: bucketName,
                    status: 'exists'
                })
            }
        }
        return NextResponse.json({ success: true, results })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
