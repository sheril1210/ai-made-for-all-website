
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { triggerCertificateGeneration } from '../lib/services/certificate-generation-service';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function recoverCertificates() {
    console.log('--- Starting Certificate Recovery Script ---');

    // 1. Fetch all completed enrollments
    const { data: enrollments, error: enrolledError } = await supabase
        .from('enrollments')
        .select('user_id, course_id, completed_at, status')
        .eq('status', 'completed')
        .is('deleted_at', null);

    if (enrolledError) {
        console.error('Error fetching enrollments:', enrolledError);
        return;
    }

    console.log(`Found ${enrollments?.length || 0} completed enrollments.`);

    for (const enrollment of enrollments || []) {
        const { user_id, course_id, completed_at } = enrollment;

        // 2. Check if a certificate already exists
        const { data: certificate, error: certError } = await supabase
            .from('certificates')
            .select('id')
            .eq('user_id', user_id)
            .eq('course_id', course_id)
            .maybeSingle();

        if (certError) {
            console.error(`Error checking certificate for user ${user_id}:`, certError);
            continue;
        }

        if (!certificate) {
            console.log(`Missing certificate for User: ${user_id}, Course: ${course_id}. Attempting to trigger...`);

            try {
                const result = await triggerCertificateGeneration(
                    user_id,
                    course_id,
                    completed_at || new Date().toISOString()
                );

                if (result.success) {
                    console.log(`✅ Successfully generated certificate ${result.certificateId} for User ${user_id}`);
                } else {
                    console.log(`❌ Failed to generate certificate for User ${user_id}: ${result.error}`);
                }
            } catch (err) {
                console.error(`💥 Exception triggering certificate for User ${user_id}:`, err);
            }
        } else {
            // Already has certificate, skip
        }
    }

    console.log('--- Certificate Recovery Script Finished ---');
}

recoverCertificates().catch(console.error);
