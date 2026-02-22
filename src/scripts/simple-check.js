
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
    const { data: roles } = await supabase.from('roles').select('name, id');
    console.log('Roles:', roles);

    for (const role of roles) {
        const { count } = await supabase
            .from('profile_roles')
            .select('*', { count: 'exact', head: true })
            .eq('role_id', role.id)
            .is('deleted_at', null);
        console.log(`Users with role ${role.name}: ${count}`);
    }

    const { data: vimal } = await supabase
        .from('profiles')
        .select('id, full_name')
        .ilike('full_name', '%vimal%')
        .single();

    if (vimal) {
        console.log(`\nVimal Profile: ${JSON.stringify(vimal)}`);
        const { data: vRoles } = await supabase
            .from('profile_roles')
            .select('*, roles(name)')
            .eq('user_id', vimal.id);
        console.log('Vimal Roles:', JSON.stringify(vRoles, null, 2));
    }

    const { data: latestQ } = await supabase
        .from('qa_questions')
        .select('id, title, course_id, created_at')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

    if (latestQ) {
        console.log(`\nLatest Question: ${JSON.stringify(latestQ)}`);
        const { data: course } = await supabase
            .from('courses')
            .select('id, title, created_by')
            .eq('id', latestQ.course_id)
            .single();
        console.log(`Course Info: ${JSON.stringify(course)}`);

        const { data: shared } = await supabase
            .from('teacher_shared_courses')
            .select('*')
            .eq('course_id', latestQ.course_id);
        console.log(`Shared status: ${JSON.stringify(shared)}`);
    }
}

check();
