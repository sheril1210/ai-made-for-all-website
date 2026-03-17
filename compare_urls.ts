
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    console.log('--- Lesson Plans File URLs ---');
    const { data: lp, error: lpError } = await supabase.from('lesson_plans').select('title, file_url');
    if (lpError) console.error(lpError);
    else lp?.forEach(l => console.log(`${l.title} | ${l.file_url}`));

    console.log('\n--- Storage Files (Root of course-videos) ---');
    const { data: st, error: stError } = await supabase.storage.from('course-videos').list();
    if (stError) console.error(stError);
    else st?.forEach(s => console.log(s.name));
}

main();
