
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkPolicies() {
    console.log('Checking certificates table RLS policies...');
    const { data, error } = await supabase.rpc('get_policies', { table_name: 'certificates' });

    if (error) {
        console.error('Error fetching policies via RPC:', error);
        // Fallback: try to see if we can update a test row (if any)
        return;
    }

    console.log('Policies:', data);
}

checkPolicies();
