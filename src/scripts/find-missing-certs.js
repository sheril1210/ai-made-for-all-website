
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
    console.log('Searching for missing certificates...');
    const { data: enrollments, error } = await supabase
        .from('enrollments')
        .select('user_id, course_id, id, status, completed_at')
        .eq('status', 'completed')
        .is('deleted_at', null);

    if (error) {
        console.error(error);
        return;
    }

    let found = 0;
    for (const e of enrollments) {
        const { data: cert } = await supabase
            .from('certificates')
            .select('id')
            .eq('user_id', e.user_id)
            .eq('course_id', e.course_id)
            .is('deleted_at', null)
            .maybeSingle();

        if (!cert) {
            console.log(`MISSING: User ${e.user_id} | Course ${e.course_id} | Enrollment ${e.id} | CompletedAt ${e.completed_at}`);
            found++;
        }
    }
    console.log(`Total missing: ${found}`);
}

run().catch(console.error);
