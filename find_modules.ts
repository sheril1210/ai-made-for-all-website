
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    const { data: modules, error } = await supabase
        .from('modules')
        .select('*');

    if (error) {
        console.error('Error:', error);
        return;
    }

    console.log(`Found ${modules?.length} total modules.`);
    modules?.forEach(m => {
        if (m.deleted_at) {
            console.log(`[DELETED] ID: ${m.id} | Title: ${m.title} | Course ID: ${m.course_id}`);
        } else {
            console.log(`[ACTIVE]  ID: ${m.id} | Title: ${m.title} | Course ID: ${m.course_id}`);
        }
    });
}

main();
