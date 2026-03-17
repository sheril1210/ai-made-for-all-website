
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    const courseId = '429724f9-48e2-4b26-80b5-0f393afb3f1a'; // Data Science
    console.log(`Checking storage for course: ${courseId}`);
    
    const { data: list, error } = await supabase.storage.from('course-videos').list(courseId);
    if (error) console.error('Error:', error);
    else console.log('List data:', JSON.stringify(list, null, 2));

    const { data: rootList } = await supabase.storage.from('course-videos').list();
     console.log('Root list:', JSON.stringify(rootList, null, 2));
}

main();
