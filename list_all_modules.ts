
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    const { data: modules, error } = await supabase
        .from('modules')
        .select('*, courses(title)');

    if (error) {
        console.error('Error:', error);
        return;
    }

    console.log('--- All Modules in Database ---');
    console.log(JSON.stringify(modules, null, 2));
    console.log(`Total Modules: ${modules?.length}`);
}

main();
