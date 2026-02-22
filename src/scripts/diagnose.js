
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
    const result = {};

    const { data: roles } = await supabase.from('roles').select('*');
    result.roles = roles;

    const { data: adminRole } = await supabase.from('roles').select('id').eq('name', 'admin').single();
    const { data: teacherRole } = await supabase.from('roles').select('id').eq('name', 'teacher').single();

    if (adminRole) {
        const { data: admins } = await supabase.from('profile_roles').select('user_id').eq('role_id', adminRole.id);
        result.admins = admins;
    }

    if (teacherRole) {
        const { data: teachers } = await supabase.from('profile_roles').select('user_id').eq('role_id', teacherRole.id);
        result.teachers = teachers;
    }

    const { data: courses } = await supabase.from('courses').select('id, title, created_by').limit(10);
    result.courses = courses;

    const { data: questions } = await supabase.from('qa_questions').select('*').order('created_at', { ascending: false }).limit(5);
    result.questions = questions;

    console.log(JSON.stringify(result, null, 2));
}

check();
