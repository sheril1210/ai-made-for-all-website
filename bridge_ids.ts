
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    const { data: lp } = await supabase.from('lesson_plans').select('title, file_url, id');
    const { data: st } = await supabase.storage.from('course-videos').list();

    console.log('--- Lesson Plan file_url vs Storage Root ---');
    lp?.forEach(l => {
        const match = st?.find(s => s.name === l.file_url);
        console.log(`LP: ${l.title} | file_url: ${l.file_url} | Storage Match: ${match ? 'YES' : 'NO'}`);
    });
}

main();
