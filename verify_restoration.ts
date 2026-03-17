
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    console.log('--- Final Course Data Verification ---');
    const { data: courses, error } = await supabase
        .from('courses')
        .select(`
            id,
            title,
            thumbnail_url,
            modules(count)
        `)
        .is('deleted_at', null);

    if (error) {
        console.error('Error:', error);
        return;
    }

    courses?.forEach(course => {
        const moduleCount = (course.modules as any)?.[0]?.count || 0;
        console.log(`Course: ${course.title}`);
        console.log(`  Thumbnail: ${course.thumbnail_url?.split('/').pop() || 'MISSING'}`);
        console.log(`  Modules:   ${moduleCount}`);
        console.log('---------------------------');
    });
}

main();
