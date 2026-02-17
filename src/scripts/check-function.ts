
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

async function run() {
    console.log('Fetching function definition...');
    const { data, error } = await supabase.rpc('get_function_definition', {
        p_function_name: 'recalculate_dreyfus_progress'
    });

    if (error) {
        // Fallback: Try to query pg_proc directly if RPC doesn't exist
        console.log('RPC failed, checking if get_function_definition exists...');
        const { data: procData, error: procError } = await supabase
            .from('pg_proc')
            .select('prosrc')
            .eq('proname', 'recalculate_dreyfus_progress')
            .limit(1);

        if (procError) {
            console.error('Error fetching from pg_proc:', procError);
        } else {
            console.log('Function Source:', procData?.[0]?.prosrc);
        }
    } else {
        console.log('Function Definition:', data);
    }
}

run();
