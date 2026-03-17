
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    const { data: courses, error } = await supabase
        .from('courses')
        .select('slug')
        .eq('title', 'Model Performance and Tuning');

    if (error) {
        console.error('Error:', error);
        return;
    }

    console.log('Slug for "Model Performance and Tuning":');
    console.log(JSON.stringify(courses, null, 2));
}

main();
