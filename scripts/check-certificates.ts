
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''; // Use service role to bypass RLS and read all
const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
    const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .limit(5);

    if (error) {
        console.error('Error fetching certificates:', error);
        return;
    }

    console.log(`Found ${data.length} certificates.`);
    if (data.length > 0) {
        console.log('Sample certificate number:', data[0].certificate_number);
        console.log('Is Revoked:', data[0].is_revoked);
    }
}

main();
