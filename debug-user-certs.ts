require('dotenv').config({ path: '.env' });
const { createAdminClient } = require('./src/lib/supabase/server');

async function debugUserCertificates() {
    const supabase = createAdminClient()
    const userId = '85068bc4-f06a-4eae-a848-5fff68780388'

    console.log(`--- Certificates for User ${userId} ---`)
    const { data: certs, error: certError } = await supabase
        .from('certificates')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

    if (certError) {
        console.error('Error fetching certificates:', certError)
    } else {
        console.log(JSON.stringify(certs, null, 2))
    }

    console.log(`\n--- Enrollments for User ${userId} ---`)
    const { data: enrolls, error: enrollError } = await supabase
        .from('enrollments')
        .select('*, courses(title)')
        .eq('user_id', userId)
        .eq('status', 'completed')
        .order('completed_at', { ascending: false })

    if (enrollError) {
        console.error('Error fetching enrollments:', enrollError)
    } else {
        console.log(JSON.stringify(enrolls, null, 2))
    }
}

debugUserCertificates().catch(console.error)
