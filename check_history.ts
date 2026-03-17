
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    console.log('--- ALL Courses (including deleted) ---');
    const { data: courses, error: cError } = await supabase
        .from('courses')
        .select('id, title, slug, deleted_at')
        .order('deleted_at', { ascending: false });
    if (cError) console.error(cError);
    else console.log(JSON.stringify(courses, null, 2));

    console.log('\n--- ALL Modules (including deleted) ---');
    const { data: modules, error: mError } = await supabase
        .from('modules')
        .select('id, title, slug, course_id, deleted_at')
        .order('deleted_at', { ascending: false });
    if (mError) console.error(mError);
    else console.log(JSON.stringify(modules, null, 2));

    console.log('\n--- Last 20 Admin Actions ---');
    const { data: actions, error: aError } = await supabase
        .from('admin_actions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);
    if (aError) console.error(aError);
    else console.log(JSON.stringify(actions, null, 2));
}

main();
