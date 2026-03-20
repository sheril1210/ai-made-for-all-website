export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { createAdminClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
/**
 * EMERGENCY DEVELOPER BYPASS
 * GET /api/dev/manual-consent-bypass?token=xxx
 * Instantly activates a student account bypassing all tunnel issues.
 * ONLY WORKS IN DEVELOPMENT.
 */
export async function GET(request: NextRequest) {
    // Security check: Only allow in development
    if (process.env.NODE_ENV === 'production') {
        return NextResponse.json({ error: 'Not allowed in production' }, { status: 403 });
    }
    const token = request.nextUrl.searchParams.get('token');
    const reset = request.nextUrl.searchParams.get('reset') === 'true';
    if (!token) {
        return NextResponse.json({ error: 'Token required' }, { status: 400 });
    }
    try {
        const supabase = createAdminClient();
        // 1. Find the consent record
        const { data: consentRecord, error: findError } = await supabase
            .from('parental_consents')
            .select('id, student_id')
            .eq('consent_token', token)
            .maybeSingle();
        if (findError || !consentRecord) {
            return NextResponse.json({ error: 'Consent record not found' }, { status: 404 });
        }
        if (reset) {
            // RESET FLOW: Mark as pending again
            await supabase
                .from('parental_consents')
                .update({
                    parent_name: null,
                    consent_given_at: null,
                })
                .eq('id', consentRecord.id);
            await supabase
                .from('profiles')
                .update({ account_status: 'pending_parental_consent' })
                .eq('id', consentRecord.student_id);
            return NextResponse.json({ success: true, message: 'Status reset to pending' });
        }
        // 2. Mark consent as given
        await supabase
            .from('parental_consents')
            .update({
                parent_name: 'Developer Bypass',
                consent_given_at: new Date().toISOString(),
            })
            .eq('id', consentRecord.id);
        // 3. Activate student
        await supabase
            .from('profiles')
            .update({ account_status: 'active' })
            .eq('id', consentRecord.student_id);
        return new NextResponse(`
      <html>
        <body style="font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; text-align: center;">
          <div>
            <h1 style="color: #10B981;">Bypass Successful!</h1>
            <p>Student account has been manually activated.</p>
            <a href="/" style="display: inline-block; padding: 10px 20px; background: #3B82F6; color: white; text-decoration: none; border-radius: 5px;">Return Home</a>
          </div>
        </body>
      </html>
    `, { headers: { 'Content-Type': 'text/html' } });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
