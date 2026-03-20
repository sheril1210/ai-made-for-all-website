export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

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
  console.log('[DEBUG] Consent Verification POST started');
  const contentType = request.headers.get('content-type') || '';
  const isForm = contentType.includes('application/x-www-form-urlencoded');
  try {
    const supabase = createAdminClient();
    let token, parentName, consent;
    if (isForm) {
      const formData = await request.formData();
      token = formData.get('token') as string;
      parentName = formData.get('parentName') as string;
      consent = formData.get('consent') === 'on' || formData.get('consent') === 'true';
    } else {
      const body = await request.json();
      token = body.token;
      parentName = body.parentName;
      consent = body.consent;
    }
    console.log('[DEBUG] Input received:', { token, parentName, consent, type: isForm ? 'FORM' : 'JSON' });
    // Validate manually to provide better error handling for forms
    const validated = verifyConsentSchema.safeParse({ token, parentName, consent });
    if (!validated.success) {
      if (isForm) {
        // Redirect back with error if it was a form
        const errorMsg = encodeURIComponent(validated.error.errors[0].message);
        return NextResponse.redirect(new URL(`/parental-consent/verify?token=${token}&error=${errorMsg}`, request.url), 303);
      }
      return NextResponse.json({ error: 'Invalid request data', details: validated.error.errors }, { status: 400 });
    }
    // Find consent record by token
    const { data: consentRecord, error: findError } = await supabase
      .from('parental_consents')
      .select('id, student_id, parent_email, consent_given_at, token_expires_at')
      .eq('consent_token', token)
      .maybeSingle();
    if (findError || !consentRecord) {
      const msg = findError ? 'System error' : 'Invalid or expired token';
      if (isForm) return NextResponse.redirect(new URL(`/parental-consent/verify?token=${token}&error=${encodeURIComponent(msg)}`, request.url), 303);
      return NextResponse.json({ error: msg }, { status: findError ? 500 : 404 });
    }
    // Check if consent already granted
    if (consentRecord.consent_given_at) {
      if (isForm) return NextResponse.redirect(new URL(`/parental-consent/verify?token=${token}`, request.url), 303);
      return NextResponse.json({ error: 'Consent already granted' }, { status: 400 });
    }
    // Check if token expired
    if (new Date() > new Date(consentRecord.token_expires_at)) {
      const msg = 'Token has expired. Please request a new email.';
      if (isForm) return NextResponse.redirect(new URL(`/parental-consent/verify?token=${token}&error=${encodeURIComponent(msg)}`, request.url), 303);
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    // Update records
    await supabase.from('parental_consents').update({
      parent_name: parentName,
      consent_given_at: new Date().toISOString(),
    }).eq('id', consentRecord.id);
    await supabase.from('profiles').update({ account_status: 'active' }).eq('id', consentRecord.student_id);
    // Get student details for notification email
    const { data: student } = await supabase.from('profiles').select('email, full_name').eq('id', consentRecord.student_id).single();
    if (student?.email) {
      try {
        const { emailService } = await import('@/lib/email-service');
        await emailService.sendAccountActivatedEmail(student.email, student.full_name || 'Student');
      } catch (e) { console.error('Email error:', e); }
    }
    if (isForm) {
      // Success redirect for forms
      return NextResponse.redirect(new URL(`/parental-consent/verify?token=${token}&success=true`, request.url), 303);
    }
    return NextResponse.json({
      success: true,
      message: 'Consent granted successfully.',
      studentName: student?.full_name,
    });
  } catch (error) {
    console.error('Fatal error in consent verification:', error);
    if (isForm) return NextResponse.redirect(new URL(`/parental-consent/verify?error=Internal+Server+Error`, request.url), 303);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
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
