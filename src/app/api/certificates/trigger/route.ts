export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { NextRequest, NextResponse } from 'next/server'
import { triggerCertificateGeneration } from '@/lib/services/certificate-generation-service'
import * as Sentry from '@sentry/nextjs'
/**
 * Webhook receiver for certificate generation
 * Triggered by Supabase when enrollment status is set to 'completed'
 */
export async function POST(request: NextRequest) {
    try {
        // For security, you should verify a webhook secret from headers
        // const authHeader = request.headers.get('authorization')
        // if (authHeader !== `Bearer ${process.env.SUPABASE_WEBHOOK_SECRET}`) {
        //   return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
        // }
        const body = await request.json()
        const { record, old_record, type } = body
        // We only care about updates to 'completed' status
        // or direct inserts of completed enrollments
        if (
            (type === 'UPDATE' && record.status === 'completed' && old_record.status !== 'completed') ||
            (type === 'INSERT' && record.status === 'completed') ||
            (type === 'UPDATE' && record.progress_percentage === 100 && old_record.progress_percentage !== 100)
        ) {
            console.log(`Triggering certificate generation for user ${record.user_id} and course ${record.course_id}`)
            const result = await triggerCertificateGeneration(
                record.user_id,
                record.course_id,
                record.completed_at || new Date().toISOString()
            )
            if (!result.success) {
                console.error('Failed to trigger certificate generation:', result.error)
                Sentry.captureException(new Error(result.error))
                return NextResponse.json({ success: false, error: result.error }, { status: 500 })
            }
            return NextResponse.json({ success: true, certificateId: result.certificateId })
        }
        return NextResponse.json({ success: true, message: 'No action needed' })
    } catch (error) {
        console.error('Webhook error:', error)
        Sentry.captureException(error)
        return NextResponse.json(
            { message: 'Internal Server Error', error: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        )
    }
}
