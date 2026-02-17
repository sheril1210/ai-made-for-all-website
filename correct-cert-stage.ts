require('dotenv').config({ path: '.env' });
const { createAdminClient } = require('./src/lib/supabase/server');
const { triggerCertificateGeneration } = require('./src/lib/services/certificate-generation-service');

async function correctCertificate() {
    const supabase = createAdminClient()
    const userId = '85068bc4-f06a-4eae-a848-5fff68780388'
    const courseId = '429724f9-48e2-4b26-80b5-0f393afb3f1a' // Data Science
    const completionDate = '2026-02-12T09:38:16.932789+00:00'

    console.log('--- Correcting Certificate Stage for Data Science ---')

    // 1. Delete the incorrect certificate record
    const { error: deleteError } = await supabase
        .from('certificates')
        .delete()
        .eq('user_id', userId)
        .eq('course_id', courseId)

    if (deleteError) {
        console.error('Error deleting old certificate:', deleteError)
        return
    }
    console.log('Deleted old certificate record.')

    // 2. Trigger regeneration (now using the fixed service logic)
    try {
        const result = await triggerCertificateGeneration(userId, courseId, completionDate)
        console.log('Regeneration Result:', JSON.stringify(result, null, 2))
    } catch (error) {
        console.error('Error triggering regeneration:', error)
    }
}

correctCertificate().catch(console.error)
