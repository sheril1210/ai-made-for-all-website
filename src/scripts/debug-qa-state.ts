import { createAdminClient } from '../lib/supabase/server';

async function debugQA() {
    const supabase = createAdminClient();

    console.log('--- Profiles ---');
    const { data: profiles } = await supabase.from('profiles').select('id, full_name, email').limit(5);
    console.log(profiles);

    console.log('\n--- Questions ---');
    const { data: questions } = await supabase.from('qa_questions').select('id, title, status, course_id, created_by').limit(5);
    console.log(questions);

    console.log('\n--- Notifications ---');
    const { data: notifications } = await supabase.from('notifications').select('id, user_id, title, created_at').order('created_at', { ascending: false }).limit(5);
    console.log(notifications);

    console.log('\n--- Shared Courses ---');
    const { data: shared } = await supabase.from('teacher_shared_courses').select('*').limit(5);
    console.log(shared);
}

debugQA();
