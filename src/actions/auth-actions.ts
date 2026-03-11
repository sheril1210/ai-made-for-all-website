'use server';

import { createAdminClient } from '@/lib/supabase/server';
import { emailService } from '@/lib/email-service';
import { getDeploymentUrl } from '@/lib/env';

/**
 * Story 2.7: Server-side Password Reset Request
 * Generates a reset link and sends it via local SMTP (or Resend in production)
 */
export async function requestPasswordReset(email: string) {
    console.log(`[AUTH_ACTION] Starting password reset request for: ${email}`);
    try {
        const supabase = createAdminClient();
        const baseUrl = getDeploymentUrl();

        // Generate a reset password link using the Admin API
        const { data, error } = await supabase.auth.admin.generateLink({
            type: 'recovery',
            email: email,
            options: {
                redirectTo: `${baseUrl}/update-password`,
            },
        });

        if (error) {
            console.error(`[AUTH_ACTION] ❌ Supabase Auth error for ${email}:`, error.message);
            // Return success even on error to prevent account enumeration (security best practice)
            return { success: true };
        }

        if (data?.properties?.action_link) {
            console.log(`[AUTH_ACTION] ✅ Reset link generated for ${email}`);

            const success = await emailService.sendPasswordResetEmail(
                email,
                data.properties.action_link
            );

            if (success) {
                console.log(`[AUTH_ACTION] ✅ Email successfully dispatched to ${email}`);
            } else {
                console.error(`[AUTH_ACTION] ❌ Failed to dispatch email to ${email}`);
            }
        } else {
            console.warn(`[AUTH_ACTION] ⚠️ No link generated in Supabase response for ${email}`);
        }

        return { success: true };
    } catch (err: any) {
        console.error(`[AUTH_ACTION] ❌ Fatal error for ${email}:`, err.message);
        return { success: true };
    }
}
