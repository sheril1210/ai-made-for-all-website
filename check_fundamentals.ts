
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    const { data: course, error } = await supabase
        .from('courses')
        .select('*')
        .eq('slug', 'fundamentals-of-ai')
        .single();

    if (error) {
        console.error('Error fetching course:', error);
        return;
    }

    const { data: modules, error: modError } = await supabase
        .from('modules')
        .select('*')
        .eq('course_id', course.id);

    console.log('Course Details:');
    console.log(JSON.stringify(course, null, 2));
    console.log('Modules:');
    console.log(JSON.stringify(modules, null, 2));
}

main();
