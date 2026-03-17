
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    console.log('--- Last 100 Admin Actions ---');
    const { data: actions, error } = await supabase
        .from('admin_actions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
    
    if (error) {
        console.error('Error:', error);
        return;
    }

    actions?.forEach(action => {
        console.log(`[${action.created_at}] ${action.action_type} on ${action.target_table}: ${JSON.stringify(action.details)}`);
    });
}

main();
