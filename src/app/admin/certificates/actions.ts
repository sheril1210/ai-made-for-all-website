'use server'

import { createAdminClient } from '@/lib/supabase/server';
import { createNotification } from '@/lib/services/notificationService';


/**
 * Revoke a certificate with reason
 * Story 6.10: Admin revocation workflow
 */
export async function revokeCertificate(
    certificateId: string,
    reason: string,
    adminId: string
) {
    const supabase = createAdminClient();

    try {
        // Update certificate
        const { data: certificate, error: updateError } = await supabase
            .from('certificates')
            .update({ is_revoked: true })
            .eq('id', certificateId)
            .select()
            .single();

        if (updateError) {
            throw new Error(`Failed to revoke certificate: ${updateError.message}`);
        }

        // Log to audit log
        const { error: auditError } = await supabase
            .from('admin_actions')
            .insert({
                admin_id: adminId,
                action: 'certificate_revoked',
                resource_type: 'certificate',
                resource_id: certificateId,
                reason,
                details: {
                    certificate_number: certificate.certificate_number,
                    student_id: certificate.user_id,
                    course_title: certificate.course_title,
                },
            });

        if (auditError) {
            console.error('Error logging revocation:', auditError);
            // Don't fail if audit fails, but log it
        }

        // Notify student
        try {
            await createNotification({
                userId: certificate.user_id,
                type: 'system',
                title: `Certificate Revoked: ${certificate.course_title}`,
                body: `Your certificate for ${certificate.course_title} has been revoked. Reason: ${reason}. Contact support if you believe this is an error.`,
                linkUrl: '/support',
            });
        } catch (notificationError) {
            console.error('Error notifying student:', notificationError);
        }

        return { success: true, certificate };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
        console.error('Error in revoke process:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Restore a revoked certificate
 * Story 6.10: Certificate restoration workflow
 */
export async function restoreCertificate(
    certificateId: string,
    reason: string,
    adminId: string
) {
    const supabase = createAdminClient();

    try {
        // Get certificate details first (for original reason if needed, though we don't store it)
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { data: _existingCert } = await supabase
            .from('certificates')
            .select('*')
            .eq('id', certificateId)
            .single();

        // Update certificate
        const { data: certificate, error: updateError } = await supabase
            .from('certificates')
            .update({ is_revoked: false })
            .eq('id', certificateId)
            .select()
            .single();

        if (updateError) {
            throw new Error(`Failed to restore certificate: ${updateError.message}`);
        }

        // Log to audit log
        const { error: auditError } = await supabase
            .from('admin_actions')
            .insert({
                admin_id: adminId,
                action: 'certificate_restored',
                resource_type: 'certificate',
                resource_id: certificateId,
                reason,
                details: {
                    certificate_number: certificate.certificate_number,
                    student_id: certificate.user_id,
                    course_title: certificate.course_title,
                },
            });

        if (auditError) {
            console.error('Error logging restoration:', auditError);
        }

        // Notify student
        try {
            await createNotification({
                userId: certificate.user_id,
                type: 'system',
                title: `Certificate Restored: ${certificate.course_title}`,
                body: `Your certificate for ${certificate.course_title} has been restored and is now valid again.`,
                linkUrl: '/my-learning/certificates',
            });
        } catch (notificationError) {
            console.error('Error notifying student:', notificationError);
        }

        return { success: true, certificate };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
        console.error('Error in restore process:', error);
        return { success: false, error: error.message };
    }
}
