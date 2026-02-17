import { createAdminClient } from '../src/lib/supabase/server'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

async function check() {
    const supabase = createAdminClient()

    console.log('--- Checking Latest Certificates ---')
    const { data: certs, error: certError } = await supabase
        .from('certificates')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(3)

    if (certError) {
        console.error('Error fetching certificates:', certError)
    } else {
        console.log(JSON.stringify(certs, null, 2))
    }

    console.log('\n--- Checking Latest Enrollments (Completed) ---')
    const { data: enrolls, error: enrollError } = await supabase
        .from('enrollments')
        .select('*, profiles(full_name), courses(title)')
        .eq('status', 'completed')
        .order('updated_at', { ascending: false })
        .limit(3)

    if (enrollError) {
        console.error('Error fetching enrollments:', enrollError)
    } else {
        console.log(JSON.stringify(enrolls, null, 2))
    }
}

check().catch(console.error)
