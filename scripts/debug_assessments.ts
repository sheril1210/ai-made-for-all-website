
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
const envPath = path.resolve(__dirname, '../.env');
dotenv.config({ path: envPath });

async function debugAssessments() {
    const { createAdminClient } = await import('../src/lib/supabase/server');
    const { checkCourseAssessmentsPassed } = await import('../src/lib/db/assessments');

    const supabase = createAdminClient();
    const testUserId = '77a890a2-73a5-4efd-bd09-45bf159ba52f'; // User from screenshot (manoj)
    const testCourseId = 'a6333cbc-a538-4f54-8f18-7ba87d61a8b8'; // Fundamentals of AI (Corrected)

    console.log(`Checking assessments for User: ${testUserId}, Course: ${testCourseId}`);

    try {
        const result = await checkCourseAssessmentsPassed(testCourseId, testUserId, supabase);
        if (result.error) {
            console.error('Error Message:', result.error.message);
            console.error('Error Stack:', result.error.stack);
            console.error('Error Details:', JSON.stringify(result.error, Object.getOwnPropertyNames(result.error)));
        } else {
            console.log('Result:', JSON.stringify(result, null, 2));
        }
    } catch (err) {
        console.error('Caught error:', err);
    }
}

debugAssessments().catch(console.error);
