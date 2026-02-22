
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
    console.log('--- RECENT QUESTIONS ---');
    const { data: questions } = await supabase
        .from('qa_questions')
        .select('id, title, course_id, created_at, status')
        .order('created_at', { ascending: false })
        .limit(3);
    console.log(JSON.stringify(questions, null, 2));

    if (questions && questions.length > 0) {
        for (const q of questions) {
            console.log(`\n--- Course Info for ${q.course_id} ---`);
            const { data: course } = await supabase
                .from('courses')
                .select('id, title, created_by')
                .eq('id', q.course_id)
                .single();
            console.log(JSON.stringify(course, null, 2));

            console.log(`\n--- Active Sharers for Course ${q.course_id} ---`);
            const { data: shared } = await supabase
                .from('teacher_shared_courses')
                .select('shared_by')
                .eq('course_id', q.course_id)
                .is('deleted_at', null);
            console.log(JSON.stringify(shared, null, 2));
        }
    }

    console.log('\n--- ALL ADMINS ---');
    const { data: admins } = await supabase
        .from('profile_roles')
        .select('user_id, roles!inner(name)')
        .eq('roles.name', 'admin');
    console.log(JSON.stringify(admins, null, 2));
}

check();
