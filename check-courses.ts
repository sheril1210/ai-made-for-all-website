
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
    console.log('Checking courses...');
    const { data: courses, error } = await supabase
        .from('courses')
        .select('id, title, slug, status, deleted_at, published_at');

    if (error) {
        console.error('Error:', error);
        return;
    }

    console.log(`Found ${courses.length} courses:`);
    courses.forEach(c => {
        console.log(`- "${c.title}" (slug: "${c.slug}") Status: ${c.status} Deleted: ${c.deleted_at}`);
    });
}

main();
