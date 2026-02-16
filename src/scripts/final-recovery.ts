
import { triggerCertificateGeneration } from '../lib/services/certificate-generation-service.js';

async function fix() {
    const userId = '06b51c41-d79c-4ff9-b488-762dd3e8daae';
    const courseId = 'a6333cbc-a538-4f54-8f18-7ba87d61a8b8';
    const completedAt = '2026-02-13T08:59:15.916342+00:00';

    console.log(`Manually triggering certificate for User ${userId}...`);
    try {
        const result = await triggerCertificateGeneration(userId, courseId, completedAt);
        console.log('Result:', JSON.stringify(result, null, 2));
    } catch (err) {
        console.error('Error:', err);
    }
}

fix();
