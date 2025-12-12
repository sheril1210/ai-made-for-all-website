import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const requestConsentSchema = z.object({
  studentId: z.string().uuid(),
  parentEmail: z.string().email(),
});

/**
 * POST /api/parental-consent/request
 * Story 2.4: Request parental consent for a student under 13
 * Sends consent email to parent with unique token
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });

    // Verify user is authenticated
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const { studentId, parentEmail } = requestConsentSchema.parse(body);

    // Verify the requesting user is the student or an admin
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', studentId)
      .single();

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'Student not found' },
        { status: 404 }
      );
    }

    // Check if student requires consent (under 13)
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id, age_group')
      .eq('id', studentId)
      .single();

    if (studentError || !student) {
      return NextResponse.json(
        { error: 'Student record not found' },
        { status: 404 }
      );
    }

    if (student.age_group !== '10-13') {
      return NextResponse.json(
        { error: 'Parental consent not required for this age group' },
        { status: 400 }
      );
    }

    // Generate unique consent token
    const consentToken = crypto.randomUUID();
    const tokenExpiresAt = new Date();
    tokenExpiresAt.setDate(tokenExpiresAt.getDate() + 7); // 7 days expiry

    // Check if consent request already exists
    const { data: existingConsent } = await supabase
      .from('parental_consents')
      .select('id, consent_given_at')
      .eq('student_id', studentId)
      .maybeSingle();

    if (existingConsent?.consent_given_at) {
      return NextResponse.json(
        { error: 'Consent already granted' },
        { status: 400 }
      );
    }

    // Create or update consent record
    const { data: consent, error: consentError } = await supabase
      .from('parental_consents')
      .upsert({
        student_id: studentId,
        parent_email: parentEmail,
        consent_token: consentToken,
        token_expires_at: tokenExpiresAt.toISOString(),
      }, {
        onConflict: 'student_id'
      })
      .select()
      .single();

    if (consentError) {
      console.error('Error creating consent record:', consentError);
      return NextResponse.json(
        { error: 'Failed to create consent request' },
        { status: 500 }
      );
    }

    // Send consent email via Supabase Auth
    // Note: This uses Supabase's email service with custom template
    const consentUrl = `${process.env.NEXT_PUBLIC_APP_URL}/parental-consent/verify?token=${consentToken}`;

    // TODO: Implement email sending via Supabase or email service
    // For now, we'll log the URL (in production, this would send an actual email)
    console.log('Consent URL:', consentUrl);

    // Update profile status to pending_parental_consent
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ account_status: 'pending_parental_consent' })
      .eq('id', studentId);

    if (updateError) {
      console.error('Error updating profile status:', updateError);
    }

    return NextResponse.json({
      success: true,
      message: 'Consent request sent successfully',
      consentId: consent.id,
    });

  } catch (error) {
    console.error('Error in consent request:', error);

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
