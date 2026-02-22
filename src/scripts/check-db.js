
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
    console.log('Checking recent notifications...');
    const { data: notifs, error: nError } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

    if (nError) console.error(nError);
    else console.log(notifs);

    console.log('\nChecking recent questions...');
    const { data: questions, error: qError } = await supabase
        .from('qa_questions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

    if (qError) console.error(qError);
    else console.log(questions);

    console.log('\nChecking current user profile role for "vimal"...');
    // Since I don't know the ID, I'll search by name
    const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .ilike('full_name', '%vimal%');

    console.log('Profiles:', profiles);

    if (profiles && profiles.length > 0) {
        for (const p of profiles) {
            const { data: roles } = await supabase
                .from('profile_roles')
                .select('*, roles(name)')
                .eq('user_id', p.id);
            console.log(`Roles for ${p.full_name}:`, roles);
        }
    }
}

check();
