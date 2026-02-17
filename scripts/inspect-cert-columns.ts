
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
    const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .eq('certificate_number', 'AIFA-2026-E69D69C8')
        .single();

    if (error) {
        console.error('Error:', error);
        return;
    }

    if (data) {
        console.log('Certificate Keys:', Object.keys(data));
        console.log('Sample Data:', data);
    } else {
        console.log('No certificates found to inspect.');
    }
}

main();
