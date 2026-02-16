
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''; // Use Service Role to write
const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
    const certNum = 'AIFA-2026-E69D69C8'; // The one we found earlier
    console.log(`Revoking certificate: ${certNum}`);

    // 1. Revoke it
    const { error: updateError } = await supabase
        .from('certificates')
        .update({ is_revoked: true })
        .eq('certificate_number', certNum);

    if (updateError) {
        console.error('Error revoking certificate:', updateError);
        return;
    }
    console.log('Certificate revoked.');

    // 2. Verify it using the library logic (simulating API)
    const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .eq('certificate_number', certNum)
        .is('deleted_at', null)
        .single();

    if (error) {
        console.error('Error fetching certificate:', error);
    } else {
        console.log('Fetched Certificate:', {
            certificate_number: data.certificate_number,
            is_revoked: data.is_revoked
        });
    }

    // 3. Check what the API would return (mocking logic from route.ts)
    if (data.is_revoked) {
        const apiResponse = {
            status: 'revoked',
            message: 'This certificate has been revoked...',
            certificate: {
                number: data.certificate_number,
                courseTitle: data.course_title,
                revokedDate: data.updated_at,
            },
        };
        console.log('API Response for Revoked:', JSON.stringify(apiResponse, null, 2));
    }
}

main();
