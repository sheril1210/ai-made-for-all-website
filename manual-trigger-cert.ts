require('dotenv').config({ path: '.env' });
const { triggerCertificateGeneration } = require('./src/lib/services/certificate-generation-service');

async function manualTrigger() {
    const userId = '85068bc4-f06a-4eae-a848-5fff68780388'
    const courseId = '429724f9-48e2-4b26-80b5-0f393afb3f1a' // Data Science
    const completionDate = '2026-02-12T09:38:16.932789+00:00'

    console.log(`--- Manually Triggering Certificate for User ${userId}, Course ${courseId} ---`)
    try {
        const result = await triggerCertificateGeneration(userId, courseId, completionDate)
        console.log('Result:', JSON.stringify(result, null, 2))
    } catch (error) {
        console.error('Error:', error)
    }
}

manualTrigger().catch(console.error)
