
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', 'd2642c93-1b04-4556-aa8d-726419afcbde')
        .single();

    if (error) {
        console.error('Error:', error);
        return;
    }

    console.log('Profile for ADMIN_ID:');
    console.log(JSON.stringify(profile, null, 2));
}

main();
