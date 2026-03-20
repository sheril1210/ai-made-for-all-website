export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { emailService } from '@/lib/email-service';
import { createAdminClient } from '@/lib/supabase/server';
const loginNotificationSchema = z.object({
    email: z.string().email(),
});
/**
 * POST /api/auth/login-notification
 * Sends a notification email to a user after a successful login
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email } = loginNotificationSchema.parse(body);
        console.log(`[EMAIL_DEBUG] Received login notification request for: ${email}`);
        // Get user's name from profiles to personalize the email
        const supabase = createAdminClient();
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('email', email)
            .single();
        const name = profile?.full_name || 'User';
        if (profileError) {
            console.warn(`[API] Could not fetch profile for ${email}:`, profileError.message);
        }
        const success = await emailService.sendLoginNotificationEmail(email, name);
        if (!success) {
            console.error(`[EMAIL_DEBUG] Email service reported failure for ${email}`);
            // We don't throw an error here to prevent blocking the client, 
            // but we return a negative response
            return NextResponse.json({ success: false, message: 'Failed to send notification' }, { status: 500 });
        }
        console.log(`[EMAIL_DEBUG] Login notification success for: ${email}`);
        return NextResponse.json({ success: true, message: 'Login notification sent' });
    } catch (error) {
        console.error('[API] Error in login notification route:', error);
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
