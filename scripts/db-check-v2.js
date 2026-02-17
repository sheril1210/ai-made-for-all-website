const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');

dotenv.config({ path: '.env' });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
    console.error('Missing environment variables');
    process.exit(1);
}

const supabase = createClient(url, key);

async function check() {
    console.log('--- Latest Certificates ---');
    const { data: certs, error: certError } = await supabase
        .from('certificates')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(3);

    if (certError) {
        console.error(certError);
    } else {
        console.log(JSON.stringify(certs, null, 2));
    }

    console.log('\n--- Latest Completed Enrollments ---');
    const { data: enrolls, error: enrollError } = await supabase
        .from('enrollments')
        .select('user_id, course_id, status, progress_percentage, updated_at')
        .eq('status', 'completed')
        .order('updated_at', { ascending: false })
        .limit(3);

    if (enrollError) {
        console.error(enrollError);
    } else {
        console.log(JSON.stringify(enrolls, null, 2));
    }
}

check().catch(console.error);
