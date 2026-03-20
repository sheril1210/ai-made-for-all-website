export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { createRouteHandlerClient, createAdminClient } from '@/lib/supabase/server';
import { getDeploymentUrl } from '@/lib/env';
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
    const supabase = createRouteHandlerClient(cookies());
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
    // This read operation uses the user's Supabase client to enforce ownership RLS
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, full_name')
      .eq('id', studentId)
      .single();
    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'Student profile access denied or not found' },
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
        { error: 'Student record not found or access denied' },
        { status: 404 }
      );
    }
    if (student.age_group !== '10-13') {
      return NextResponse.json(
        { error: 'Parental consent not required for this age group' },
        { status: 400 }
      );
    }
    // USE ADMIN CLIENT FOR WRITE OPERATIONS
    // This bypasses RLS for sensitive system operations after validation
    const adminSupabase = createAdminClient();
    // Generate unique consent token
    const consentToken = crypto.randomUUID();
    const tokenExpiresAt = new Date();
    tokenExpiresAt.setDate(tokenExpiresAt.getDate() + 7); // 7 days expiry
    // Check if consent request already exists
    const { data: existingConsent } = await adminSupabase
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
    // Get student name for the email
    const studentName = (profile as any).full_name || 'Your child';
    // Create or update consent record using a manual upsert pattern if student_id uniquely identifies the record
    // Note: If no unique constraint exists on student_id, upsert with onConflict will fail.
    // We'll use a standard insert or update based on existence.
    let consent;
    if (existingConsent) {
      const { data, error: updateErr } = await adminSupabase
        .from('parental_consents')
        .update({
          parent_email: parentEmail,
          consent_token: consentToken,
          token_expires_at: tokenExpiresAt.toISOString(),
        })
        .eq('id', existingConsent.id)
        .select()
        .single();
      if (updateErr) throw updateErr;
      consent = data;
    } else {
      const { data, error: insertErr } = await adminSupabase
        .from('parental_consents')
        .insert({
          student_id: studentId,
          parent_email: parentEmail,
          consent_token: consentToken,
          token_expires_at: tokenExpiresAt.toISOString(),
        })
        .select()
        .single();
      if (insertErr) throw insertErr;
      consent = data;
    }
    // Send consent email
    const consentUrl = `${getDeploymentUrl()}/parental-consent/verify?token=${consentToken}`;
    try {
      const { emailService } = await import('@/lib/email-service');
      await emailService.sendParentalConsentEmail(parentEmail, studentName, consentUrl);
    } catch (emailErr) {
      console.error('Failed to send consent email:', emailErr);
    }
    // Update profile status to pending_parental_consent
    const { error: profileUpdateErr } = await adminSupabase
      .from('profiles')
      .update({ account_status: 'pending_parental_consent' })
      .eq('id', studentId);
    if (profileUpdateErr) {
      console.error('Error updating profile status:', profileUpdateErr);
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
