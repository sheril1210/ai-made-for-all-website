
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    console.log('--- Lesson Plans ---');
    const { data: lessonPlans, error: lpError } = await supabase
        .from('lesson_plans')
        .select('*');
    if (lpError) console.error(lpError);
    else console.log(JSON.stringify(lessonPlans, null, 2));

    console.log('\n--- Teacher Classes ---');
    const { data: classes, error: cError } = await supabase
        .from('teacher_classes')
        .select('*');
    if (cError) console.error(cError);
    else console.log(JSON.stringify(classes, null, 2));
}

main();
