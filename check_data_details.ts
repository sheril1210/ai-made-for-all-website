
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
    console.log('--- Detailed Data Check ---');
    
    const { data: courses, error: courseError } = await supabase
        .from('courses')
        .select('id, title, thumbnail_url, status, deleted_at');

    if (courseError) {
        console.error('Error fetching courses:', courseError);
        return;
    }

    const { data: modules, error: moduleError } = await supabase
        .from('modules')
        .select('id, course_id, title, deleted_at');

    if (moduleError) {
        console.error('Error fetching modules:', moduleError);
        return;
    }

    console.log(`Found ${courses.length} courses and ${modules.length} modules.`);

    courses.forEach(c => {
        const courseModules = modules.filter(m => m.course_id === c.id);
        const activeModules = courseModules.filter(m => !m.deleted_at);
        console.log(`Course: "${c.title}"`);
        console.log(`  - ID: ${c.id}`);
        console.log(`  - Status: ${c.status}`);
        console.log(`  - Deleted: ${c.deleted_at}`);
        console.log(`  - Thumbnail URL: ${c.thumbnail_url}`);
        console.log(`  - Total Modules: ${courseModules.length}`);
        console.log(`  - Active Modules: ${activeModules.length}`);
        if (activeModules.length > 0) {
            console.log(`    - Modules: ${activeModules.map(m => m.title).join(', ')}`);
        }
        console.log('---------------------------');
    });
}

main();
