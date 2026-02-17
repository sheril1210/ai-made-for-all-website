
import dotenv from 'dotenv';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

// Load env vars
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function listNotifications() {
    console.log('--- Checking Verification Data ---');

    const testUserId = '0d6644f6-f4aa-4bd3-841d-942566ba8a9f'; // deepak

    // Check notifications
    console.log(`\nNotifications for user ${testUserId}:`);
    const { data: notifications, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', testUserId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching notifications:', error);
    } else {
        console.log(`Found ${notifications.length} notifications.`);
        notifications.forEach(n => {
            console.log(`- [${n.created_at}] Type: ${n.notification_type}, Title: ${n.title}, Read: ${n.read_at ? 'Yes' : 'No'}, Deleted: ${n.deleted_at ? 'Yes' : 'No'}`);
        });
    }
}

listNotifications();
