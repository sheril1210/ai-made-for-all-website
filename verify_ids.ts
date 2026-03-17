
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    const { data: courses } = await supabase.from('courses').select('id, title');
    const { data: root } = await supabase.storage.from('course-videos').list();

    console.log('--- DB IDs ---');
    courses?.forEach(c => console.log(`${c.id} | ${c.title}`));

    console.log('\n--- Storage Root ---');
    root?.forEach(r => console.log(`${r.name} | ${r.id ? 'File' : 'Folder'}`));
}

main();
