require('dotenv').config({ path: '.env' });
const { createAdminClient } = require('./src/lib/supabase/server');

async function debugData() {
    const supabase = createAdminClient()

    console.log('--- Latest Certificates ---')
    const { data: certs, error: certError } = await supabase
        .from('certificates')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5)

    if (certError) {
        console.error('Error fetching certificates:', certError)
    } else {
        console.log(JSON.stringify(certs, null, 2))
    }

    console.log('\n--- Latest Completed Enrollments ---')
    const { data: enrolls, error: enrollError } = await supabase
        .from('enrollments')
        .select('*, courses(title)')
        .eq('status', 'completed')
        .order('completed_at', { ascending: false })
        .limit(5)

    if (enrollError) {
        console.error('Error fetching enrollments:', enrollError)
    } else {
        console.log(JSON.stringify(enrolls, null, 2))
    }
}

debugData().catch(console.error)
