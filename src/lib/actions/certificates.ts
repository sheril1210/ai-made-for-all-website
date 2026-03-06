'use server'

import { createSessionClient, createAdminClient } from '@/lib/supabase/server'
import { triggerCertificateGeneration } from '@/lib/services/certificate-generation-service'
import { revalidatePath } from 'next/cache'

/**
 * Manual trigger for certificate generation
 * Used as a fallback if automatic generation fails or doesn't trigger
 */
export async function manualTriggerCertificateAction(
    courseId: string
): Promise<{ success: boolean; certificateId?: string; error?: string; assessmentsPending?: boolean }> {
    try {
        const supabase = createSessionClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return { success: false, error: 'Unauthorized' }
        }

        // Get enrollment to check completion status
        const { data: enrollment, error: enrollmentError } = await supabase
            .from('enrollments')
            .select('status, progress_percentage, completed_at')
            .eq('user_id', user.id)
            .eq('course_id', courseId)
            .maybeSingle()

        if (enrollmentError || !enrollment) {
            return { success: false, error: 'Enrollment not found' }
        }

        if (enrollment.status !== 'completed' && enrollment.progress_percentage < 100) {
            return { success: false, error: 'Course must be completed to generate a certificate' }
        }

        // Trigger generation
        const result = await triggerCertificateGeneration(
            user.id,
            courseId,
            enrollment.completed_at || new Date().toISOString()
        )

        revalidatePath('/my-learning/analytics')
        revalidatePath('/my-learning/certificates')

        return result
    } catch (error: any) {
        console.error('Error in manualTriggerCertificateAction:', error)
        return { success: false, error: error.message || 'An unexpected error occurred' }
    }
}

/**
 * Mark a certificate as celebrated (modal shown)
 */
export async function markCertificateCelebratedAction(certificateId: string): Promise<{ success: boolean; error?: string }> {
    try {
        // Use session client to get current user securely
        const sessionClient = createSessionClient()
        const { data: { user } } = await sessionClient.auth.getUser()

        if (!user) {
            return { success: false, error: 'Unauthorized' }
        }

        // Use admin client to perform the update (bypasses RLS)
        // We still restrict by user_id to ensure a user only marks their own certificate
        const adminClient = createAdminClient()
        const { error } = await adminClient
            .from('certificates')
            .update({ celebration_shown_at: new Date().toISOString() })
            .eq('id', certificateId)
            .eq('user_id', user.id)

        if (error) {
            console.error('Error marking certificate as celebrated (admin):', error)
            return { success: false, error: error.message }
        }

        return { success: true }
    } catch (error: any) {
        console.error('Error in markCertificateCelebratedAction:', error)
        return { success: false, error: error.message || 'An unexpected error occurred' }
    }
}
