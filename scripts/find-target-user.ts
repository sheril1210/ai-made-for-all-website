
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

const envPath = path.resolve(__dirname, '../.env');
const envLocalPath = path.resolve(__dirname, '../.env.local');
dotenv.config({ path: envPath });
dotenv.config({ path: envLocalPath });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) process.exit(1);

const supabase = createClient(supabaseUrl, supabaseKey);

async function findUser() {
    console.log('Searching for user with specific notifications...');

    // Search for notifications that match the screenshot
    const { data: notifications, error } = await supabase
        .from('notifications')
        .select('user_id, title, created_at')
        .eq('title', 'Assessment Graded: short answer')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error:', error);
        return;
    }

    if (notifications.length === 0) {
        console.log('No users found with that notification.');
    } else {
        console.log(`Found ${notifications.length} matching notifications.`);
        const userIds = [...new Set(notifications.map(n => n.user_id))];
        console.log('User IDs:', userIds);

        for (const uid of userIds) {
            const { data: profile } = await supabase.from('profiles').select('full_name, email').eq('id', uid).single();
            const { data: notifCount } = await supabase.from('notifications').select('id', { count: 'exact' }).eq('user_id', uid);
            console.log(`User: ${uid} | Name: ${profile?.full_name} | Total Notifs: ${notifCount?.count}`);
        }
    }
}

findUser().catch(console.error);
