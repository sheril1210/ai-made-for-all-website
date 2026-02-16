
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
const envPath = path.resolve(__dirname, '../.env');
const envLocalPath = path.resolve(__dirname, '../.env.local');
dotenv.config({ path: envPath });
dotenv.config({ path: envLocalPath });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase URL or Key');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function debugUserNotifications() {
    const nameToSearch = 'manoj'; // From screenshot

    console.log(`Searching for user: ${nameToSearch}`);

    // 1. Find user
    const { data: users, error: userError } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .ilike('full_name', `%${nameToSearch}%`);

    if (userError || !users || users.length === 0) {
        console.error('User not found:', userError || 'No results');
        const { data: allUsers } = await supabase.from('profiles').select('id, full_name').limit(5);
        console.log('Sample users:', allUsers);
        return;
    }

    console.log(`Found ${users.length} users matching "${nameToSearch}":`);
    users.forEach(u => console.log(`- ${u.full_name} (${u.id})`));

    const targetUser = users[0];
    console.log(`\nChecking notifications for ${targetUser.full_name} (${targetUser.id})...`);

    // 2. Get notifications
    const { data: notifications, error: notifError } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', targetUser.id)
        .order('created_at', { ascending: false })
        .limit(10);

    if (notifError) {
        console.error('Error fetching notifications:', notifError);
        return;
    }

    console.log(`\nFound ${notifications?.length || 0} recent notifications:`);
    notifications?.forEach(n => {
        console.log(`[${n.created_at}] [${n.notification_type}] ${n.title} (Read: ${n.read_at ? 'Yes' : 'No'})`);
    });

    // 3. Check certificates
    const { data: certificates } = await supabase
        .from('certificates')
        .select('*')
        .eq('user_id', targetUser.id);

    console.log(`\nFound ${certificates?.length || 0} certificates:`);
    certificates?.forEach(c => {
        console.log(`[${c.completion_date}] ${c.course_title} (${c.certificate_number})`);
    });
}

debugUserNotifications().catch(console.error);
