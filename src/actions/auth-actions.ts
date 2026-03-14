'use server';

import { createAdminClient } from '@/lib/supabase/server';
import { emailService } from '@/lib/email-service';
import { getDeploymentUrl } from '@/lib/env';
import { headers } from 'next/headers';

/**
 * Story 2.7: Server-side Password Reset Request
 * Generates a reset link and sends it via local SMTP (or Resend in production)
 */
export async function requestPasswordReset(email: string) {
    const normalizedEmail = email.toLowerCase().trim();
    console.log(`[AUTH_ACTION] Starting password reset request for: ${normalizedEmail}`);
    try {
        const supabase = createAdminClient();
        
        // IMPROVEMENT: Use the current host header to build the redirect URL.
        // This ensures the link works whether you're on localtunnel, Vercel preview, or Production.
        let baseUrl;
        if (process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes('localhost') && !process.env.NEXT_PUBLIC_SITE_URL.includes('127.0.0.1')) {
            baseUrl = process.env.NEXT_PUBLIC_SITE_URL.endsWith('/') ? process.env.NEXT_PUBLIC_SITE_URL.slice(0, -1) : process.env.NEXT_PUBLIC_SITE_URL;
        } else {
            const host = headers().get('host');
            const protocol = host?.includes('localhost') || host?.includes('127.0.0.1') ? 'http' : 'https';
            baseUrl = `${protocol}://${host}`;
        }
        const redirectTo = `${baseUrl}/update-password`;
        
        console.log(`[AUTH_ACTION] 🔗 Dynamic redirect target for ${email}: ${redirectTo}`);

        // Generate a reset password link using the Admin API
        const { data, error } = await supabase.auth.admin.generateLink({
            type: 'recovery',
            email: email,
            options: {
                redirectTo: redirectTo,
            },
        });

        if (error) {
            console.error(`[AUTH_ACTION] ❌ Supabase Auth error for ${email}:`, error.message);
            // Return success even on error to prevent account enumeration (security best practice)
            return { success: true };
        }

        if (data?.properties?.action_link) {
            console.log(`[AUTH_ACTION] ✅ Reset link generated for ${email}`);

            // IMPROVEMENT: If on localtunnel, wrap the link to ensure the bypass cookie is set
            // BEFORE reaching the Supabase redirect. This prevents the hash from being stripped.
            let resetLink = data.properties.action_link;
            if (baseUrl.includes('loca.lt')) {
                resetLink = `${baseUrl}/api/localtunnel-bypass?target=${encodeURIComponent(resetLink)}`;
                console.log(`[AUTH_ACTION] 🔗 Wrapped link for localtunnel bypass`);
            }

            const success = await emailService.sendPasswordResetEmail(
                email,
                resetLink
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
