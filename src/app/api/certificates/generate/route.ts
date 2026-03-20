export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { NextRequest, NextResponse } from 'next/server'
import * as Sentry from '@sentry/nextjs'
import { GenerateCertificateInput } from '@/types/dreyfus'
export async function POST(request: NextRequest) {
  try {
    const input: GenerateCertificateInput = await request.json()
    // Validate input
    if (!input.user_id || !input.course_id) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      )
    }
    // Call the centralized internal service logic
    const { generateCertificateInternal } = await import('@/lib/services/certificate-generation-service')
    const result = await generateCertificateInternal(input)
    if (!result.success) {
      return NextResponse.json(
        { message: result.error || 'Failed to generate certificate' },
        { status: 500 }
      )
    }
    return NextResponse.json(result)
  } catch (error) {
    console.error('Certificate generation API error:', error)
    Sentry.captureException(error)
    return NextResponse.json(
      {
        message: 'Failed to generate certificate',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
