import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import QRCode from 'qrcode'
import { uploadCertificatePDF } from '@/lib/services/certificate-generation-service'
import { getDeploymentUrl } from '@/lib/env'
import type { GenerateCertificateInput } from '@/types/dreyfus'
import * as Sentry from '@sentry/nextjs'
import { notifyCertificateEarned, notifyChildCertificateEarned } from '@/lib/services/notificationService'

// Helper to generate unique certificate number
function generateCertificateNumber(): string {
  const year = new Date().getFullYear()
  const randomHex = Math.random().toString(16).substring(2, 10).toUpperCase().padStart(8, '0')
  return `AIFA-${year}-${randomHex}`
}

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
