
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
    console.log('Searching for missing certificates to trigger...');
    const { data: enrollments } = await supabase
        .from('enrollments')
        .select('user_id, course_id, id, status, completed_at')
        .eq('status', 'completed')
        .is('deleted_at', null);

    for (const e of enrollments) {
        const { data: cert } = await supabase
            .from('certificates')
            .select('id')
            .eq('user_id', e.user_id)
            .eq('course_id', e.course_id)
            .is('deleted_at', null)
            .maybeSingle();

        if (!cert) {
            console.log(`Triggering for User ${e.user_id} | Course ${e.course_id}...`);

            // We will call the API endpoint instead of trying to import the service (to avoid ESM/TS issues in script)
            // BUT we need the certificate generation logic to RUN.
            // Calling the API is the safest way as it uses the production code structure.

            try {
                const response = await fetch(`${siteUrl}/api/certificates/trigger`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        type: 'INSERT', // Simulation
                        record: {
                            user_id: e.user_id,
                            course_id: e.course_id,
                            status: 'completed',
                            completed_at: e.completed_at
                        }
                    })
                });

                const result = await response.json();
                if (result.success) {
                    console.log(`✅ Success for User ${e.user_id}: ${result.certificateId}`);
                } else {
                    console.log(`❌ Failed for User ${e.user_id}: ${result.error}`);
                }
            } catch (err) {
                console.error(`💥 Error for User ${e.user_id}:`, err.message);
            }
        }
    }
}

run().catch(console.error);
