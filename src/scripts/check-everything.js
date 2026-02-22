
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
    console.log('--- ALL ROLES ---');
    const { data: roles } = await supabase.from('roles').select('*');
    console.log(JSON.stringify(roles, null, 2));

    console.log('\n--- ALL PROFILE ROLES (limit 10) ---');
    const { data: profileRoles } = await supabase
        .from('profile_roles')
        .select('*, roles(name)')
        .limit(10);
    console.log(JSON.stringify(profileRoles, null, 2));

    console.log('\n--- ALL COURSES (limit 5) ---');
    const { data: courses } = await supabase
        .from('courses')
        .select('id, title, created_by')
        .limit(5);
    console.log(JSON.stringify(courses, null, 2));

    console.log('\n--- RECENT NOTIFICATIONS ---');
    const { data: notifs } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
    console.log(JSON.stringify(notifs, null, 2));
}

check();
