export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

/**
 * Certificate Verification API Endpoint
 * Story 6.8: Public Certificate Verification System
 *
 * GET /api/certificates/verify?number={certificate_number}
 * Public endpoint with rate limiting (10 verifications per IP per minute)
 */
import { NextRequest, NextResponse } from 'next/server';
import { verifyCertificate } from '@/lib/certificates';
import { checkRateLimit, RATE_LIMIT_CONFIGS, rateLimitResponse } from '@/lib/rate-limit';
/**
 * GET /api/certificates/verify
 * Query params:
 * - number: certificate number (required)
 *
 * Example: GET /api/certificates/verify?number=AIFA-2025-A3F2B7C1
 */
export async function GET(request: NextRequest) {
  try {
    // Get client IP for rate limiting
    const ip =
      request.headers.get('x-forwarded-for') ||
      request.headers.get('x-real-ip') ||
      'unknown';
    // Check rate limit: 10 verifications per IP per minute
    const limit = await checkRateLimit(ip, 'certificate_verify', RATE_LIMIT_CONFIGS.CERTIFICATE_VERIFY);
    if (!limit.success) {
      return rateLimitResponse(limit, 'Too many verification requests. Please wait.');
    }
    // Get certificate number from query params
    const { searchParams } = new URL(request.url);
    const certificateNumber = searchParams.get('number');
    if (!certificateNumber) {
      return NextResponse.json(
        {
          error: 'Missing certificate number',
          message: 'Please provide a certificate number to verify',
        },
        { status: 400 }
      );
    }
    // Verify certificate
    const result = await verifyCertificate(certificateNumber);
    // Return verification result
    if (result.status === 'valid') {
      return NextResponse.json({
        status: 'valid',
        message: result.message,
        certificate: {
          number: result.certificate?.certificate_number,
          studentName: result.certificate?.full_name,
          courseTitle: result.certificate?.course_title,
          dreyfusStage: result.certificate?.dreyfus_stage,
          completionDate: result.certificate?.completion_date,
          issuedDate: result.certificate?.issued_date,
          verificationTimestamp: new Date().toISOString(),
          verifiedBy: 'verification.ai-made-for-all.com',
        },
      });
    } else if (result.status === 'revoked') {
      return NextResponse.json({
        status: 'revoked',
        message: result.message,
        certificate: {
          number: result.certificate?.certificate_number,
          courseTitle: result.certificate?.course_title,
          revokedDate: result.certificate?.revoked_at || result.certificate?.updated_at,
        },
      });
    } else {
      return NextResponse.json(
        {
          status: 'invalid',
          message: result.message,
          entered: certificateNumber,
        },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('Certificate verification error:', error);
    return NextResponse.json(
      {
        error: 'Verification failed',
        message: 'An error occurred while verifying the certificate',
      },
      { status: 500 }
    );
  }
}
