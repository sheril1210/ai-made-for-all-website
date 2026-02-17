
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkAssessments() {
    const courseSlug = 'fundamentals-of-ai';

    // 1. Get Course ID
    const { data: course, error: courseError } = await supabase
        .from('courses')
        .select('id, title')
        .eq('slug', courseSlug)
        .single();

    if (courseError || !course) {
        console.error('Course not found:', courseError);
        return;
    }

    console.log(`Course Found: ${course.title} (${course.id})`);

    // 2. Get Modules
    const { data: modules, error: modulesError } = await supabase
        .from('modules')
        .select('id, title, slug')
        .eq('course_id', course.id)
        .order('order_index');

    if (modulesError) {
        console.error('Error fetching modules:', modulesError);
        return;
    }

    console.log(`\nModules (${modules.length}):`);
    modules.forEach(m => console.log(`- [${m.id}] ${m.title} (${m.slug})`));

    // 3. Get Assessments
    const { data: assessments, error: assessError } = await supabase
        .from('assessments')
        .select('id, title, module_id, course_id')
        .eq('course_id', course.id);

    if (assessError) {
        console.error('Error fetching assessments:', assessError);
        return;
    }

    console.log(`\nAssessments (${assessments.length}):`);
    assessments.forEach(a => {
        const linkedModule = modules.find(m => m.id === a.module_id);
        console.log(`- [${a.id}] ${a.title}`);
        console.log(`  Linked Module ID: ${a.module_id || 'NULL'}`);
        console.log(`  Linked Module Name: ${linkedModule?.title || 'NONE'}`);
    });
}

checkAssessments();
