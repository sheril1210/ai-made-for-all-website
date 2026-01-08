import { createAdminClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const verifyConsentSchema = z.object({
  token: z.string().uuid(),
  parentName: z.string().min(2).max(100),
  consent: z.boolean().refine((val) => val === true, {
    message: 'Consent must be granted',
  }),
});

/**
 * POST /api/parental-consent/verify
 * Story 2.4: Verify and grant parental consent
 * Parent submits consent form with token
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createAdminClient();

    // Parse and validate request body
    const body = await request.json();
    const { token, parentName, consent } = verifyConsentSchema.parse(body);

    // Find consent record by token
    const { data: consentRecord, error: findError } = await supabase
      .from('parental_consents')
      .select('id, student_id, parent_email, consent_given_at, token_expires_at')
      .eq('consent_token', token)
      .maybeSingle();

    if (findError || !consentRecord) {
      return NextResponse.json(
        { error: 'Invalid or expired consent token' },
        { status: 404 }
      );
    }

    // Check if consent already granted
    if (consentRecord.consent_given_at) {
      return NextResponse.json(
        { error: 'Consent already granted' },
        { status: 400 }
      );
    }

    // Check if token expired
    const now = new Date();
    const expiresAt = new Date(consentRecord.token_expires_at);
    if (now > expiresAt) {
      return NextResponse.json(
        { error: 'Consent token has expired. Please request a new consent email.' },
        { status: 400 }
      );
    }

    // Update consent record
    const { error: updateError } = await supabase
      .from('parental_consents')
      .update({
        parent_name: parentName,
        consent_given_at: new Date().toISOString(),
      })
      .eq('id', consentRecord.id);

    if (updateError) {
      console.error('Error updating consent record:', updateError);
      return NextResponse.json(
        { error: 'Failed to grant consent' },
        { status: 500 }
      );
    }

    // Update student profile status to active
    const { error: profileUpdateError } = await supabase
      .from('profiles')
      .update({ account_status: 'active' })
      .eq('id', consentRecord.student_id);

    if (profileUpdateError) {
      console.error('Error updating profile status:', profileUpdateError);
      return NextResponse.json(
        { error: 'Failed to activate account' },
        { status: 500 }
      );
    }

    // Get student details for notification email
    const { data: student } = await supabase
      .from('profiles')
      .select('email, full_name')
      .eq('id', consentRecord.student_id)
      .single();

    // Send confirmation email to student
    if (student?.email) {
      try {
        const { emailService } = await import('@/lib/email-service');
        await emailService.sendAccountActivatedEmail(student.email, student.full_name || 'Student');
      } catch (emailErr) {
        console.error('Failed to send activation email:', emailErr);
      }
    }
    console.log('Student account activated:', student?.email);

    return NextResponse.json({
      success: true,
      message: 'Consent granted successfully. The student account is now active.',
      studentName: (student as any)?.full_name,
    });

  } catch (error) {
    console.error('Error in consent verification:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/parental-consent/verify?token=xxx
 * Story 2.4: Get consent request details for display on consent form
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createAdminClient();

    const searchParams = request.nextUrl.searchParams;
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        { error: 'Token is required' },
        { status: 400 }
      );
    }

    // Find consent record by token
    const { data: consentRecord, error: findError } = await supabase
      .from('parental_consents')
      .select('id, student_id, parent_email, consent_given_at, token_expires_at')
      .eq('consent_token', token)
      .maybeSingle();

    if (findError) {
      console.error('Error finding consent record:', findError);
      return NextResponse.json(
        { error: 'Invalid consent token' },
        { status: 404 }
      );
    }

    if (!consentRecord) {
      return NextResponse.json(
        { error: 'Invalid consent token' },
        { status: 404 }
      );
    }

    // Get student name separately
    const { data: studentProfile } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', consentRecord.student_id)
      .single();

    // Check if consent already granted
    if (consentRecord.consent_given_at) {
      return NextResponse.json({
        alreadyGranted: true,
        message: 'Consent has already been granted for this student',
        grantedAt: consentRecord.consent_given_at,
        studentName: studentProfile?.full_name,
      });
    }

    // Check if token expired
    const now = new Date();
    const expiresAt = new Date(consentRecord.token_expires_at);
    const isExpired = now > expiresAt;

    return NextResponse.json({
      valid: !isExpired,
      expired: isExpired,
      studentName: studentProfile?.full_name,
      parentEmail: consentRecord.parent_email,
      expiresAt: consentRecord.token_expires_at,
    });

  } catch (error) {
    console.error('Error getting consent details:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
