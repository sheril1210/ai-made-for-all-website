
import fs from 'fs';
import path from 'path';

// Helper to load env vars
function loadEnv(filename: string) {
    const envPath = path.resolve(process.cwd(), filename);
    if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, 'utf8');
        content.split(/\r?\n/).forEach(line => {
            const match = line.match(/^\s*([\w_]+)\s*=\s*(.*)$/);
            if (match) {
                const key = match[1];
                let value = match[2].trim();
                if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
                    value = value.slice(1, -1);
                }
                process.env[key] = value;
            }
        });
    }
}

loadEnv('.env');
loadEnv('.env.local');

// Mock next/headers
import { createClient } from '@supabase/supabase-js';

async function testTrigger() {
    const userId = '85068bc4-f06a-4eae-a848-5fff68780388';
    const courseId = '2f10e7f7-7d71-4915-bd00-3265ff0f8afc'; // Unsupervised Learning Fundamentals

    console.log(`Triggering certificate for user ${userId}, course ${courseId}...`);

    // We need to import the service. 
    // Since it uses '@/lib/supabase/server', we might have issues with next/headers in a script.
    // We'll try to use a mock or just call the logic directly if possible.

    // Actually, let's just use the service but we need to ensure createAdminClient works.
    // In our previous scripts it failed because of imports.

    // I'll re-implement the trigger logic here to see what's happening.
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

    const { checkCourseAssessmentsPassed } = await import('./src/lib/db/assessments');
    const { getCourseProgressPercentage } = await import('./src/lib/db/progress');

    const { passedAll, totalAssessments, passedCount, error: assessmentError } =
        await checkCourseAssessmentsPassed(courseId, userId, supabase);

    console.log(`Assessment Status: passedAll=${passedAll}, ${passedCount}/${totalAssessments} passed`);

    const { percentage: progressPercent, error: progressError } = await getCourseProgressPercentage(userId, courseId, supabase);
    console.log(`Course Progress: ${progressPercent}%`);

    if (!passedAll || progressPercent < 100) {
        console.log('Requirements NOT met.');
        return;
    }

    console.log('Requirements MET. Attempting to call the actual service...');

    // We'll try to call the service now that we know requirements are met.
    // We need to handle the next/headers issue.
    // Let's see if we can just import the function.
    try {
        const { triggerCertificateGeneration } = await import('./src/lib/services/certificate-generation-service');
        console.log('Calling triggerCertificateGeneration with new upsert logic...');
        const result = await triggerCertificateGeneration(userId, courseId, new Date().toISOString());
        console.log('Trigger Result:', result);

        if (!result.success && result.error?.includes('conflict')) {
            console.log('Upsert worked (conflict detected or handled)!');
        }
    } catch (e) {
        console.error('Trigger failed with error:', e);
    }
}

testTrigger().catch(console.error);
