
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function checkCasing() {
    const { data: courses } = await supabase
        .from('courses')
        .select('slug, dreyfus_stage')
        .limit(10);

    console.log('Courses Sample:', JSON.stringify(courses, null, 2));

    const { data: reqs } = await supabase
        .from('dreyfus_stage_requirements')
        .select('*');

    console.log('Requirements:', JSON.stringify(reqs, null, 2));
}

checkCasing();
