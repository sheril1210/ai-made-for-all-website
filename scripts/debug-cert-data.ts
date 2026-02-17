
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

const envPath = path.resolve(__dirname, '../.env');
const envLocalPath = path.resolve(__dirname, '../.env.local');
dotenv.config({ path: envPath });
dotenv.config({ path: envLocalPath });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Use service role to see "truth"

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function debugCertificates() {
    console.log('--- Inspecting Certificates Table ---');

    // 1. Check one record to see columns
    const { data: sample, error: sampleError } = await supabase
        .from('certificates')
        .select('*')
        .limit(1)
        .single();

    if (sampleError) {
        console.error('Error fetching sample:', sampleError);
    } else {
        console.log('Sample Record Keys:', Object.keys(sample));
        console.log('Has full_name?', 'full_name' in sample);
        console.log('Sample full_name:', sample.full_name);
    }

    // 2. Test the specific query used in getAdminCertificates
    console.log('\n--- Testing List Query ---');
    let query = supabase
        .from('certificates')
        .select('*', { count: 'exact' })
        .is('deleted_at', null)
        .order('issued_date', { ascending: false })
        .range(0, 19);

    const { data: list, error: listError, count } = await query;

    if (listError) {
        console.error('List Query Error:', listError);
    } else {
        console.log(`List Query Success. Count: ${count}, Returned: ${list.length}`);
    }
}

debugCertificates().catch(console.error);
