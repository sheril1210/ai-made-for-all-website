
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

const envPath = path.resolve(__dirname, '../.env');
const envLocalPath = path.resolve(__dirname, '../.env.local');
dotenv.config({ path: envPath });
dotenv.config({ path: envLocalPath });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Use service role key to bypass RLS for debugging
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing URL or SERVICE_ROLE_KEY');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function deepDebug() {
    const targetName = 'manoj';
    console.log(`--- Deep Debug for "${targetName}" ---`);

    // 1. Find ALL users with this name
    const { data: users, error: userError } = await supabase
        .from('profiles')
        .select('id, full_name, email, last_sign_in_at, created_at') // Added timestamps
        .ilike('full_name', `%${targetName}%`);

    if (userError) {
        console.error('Error searching users:', userError);
        return;
    }

    console.log(`Found ${users?.length || 0} users:`);

    for (const user of users || []) {
        console.log(`\nUSER: ${user.full_name} (${user.id})`);
        console.log(`Email: ${user.email}`);
        console.log(`Created: ${user.created_at}, Last Sign-in: ${user.last_sign_in_at}`);

        // 2. Check Notifications
        const { data: notifs } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

        console.log(`  -> Notifications (${notifs?.length}):`);
        notifs?.forEach(n => {
            console.log(`     - [${n.created_at}] ${n.title} (Read: ${!!n.read_at}) Type: ${n.notification_type}`);
        });

        // 3. Check Certificates
        const { data: certs } = await supabase
            .from('certificates')
            .select('*')
            .eq('user_id', user.id);

        console.log(`  -> Certificates (${certs?.length}):`);
        certs?.forEach(c => {
            console.log(`     - [${c.created_at}] ${c.course_title}`);
        });
    }
}

deepDebug().catch(console.error);
