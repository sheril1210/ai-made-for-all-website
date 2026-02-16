
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function listNotifications() {
    const testUserId = '77a890a2-73a5-4efd-bd09-45bf159ba52f'; // User from screenshot
    console.log(`Listing ALL notifications for user ${testUserId}...`);

    const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', testUserId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error:', error);
    } else {
        console.log(`Found ${data.length} notifications:`);
        data.forEach(n => {
            console.log('------------------------------------------------');
            console.log(`ID: ${n.id}`);
            console.log(`Title: ${n.title}`);
            console.log(`Type: ${n.notification_type}`);
            console.log(`Created At: ${n.created_at}`);
            console.log(`Deleted At: ${n.deleted_at} (Should be null to be visible)`);
            console.log(`Read At: ${n.read_at}`);
            console.log(`Link: ${n.link_url}`);
        });
    }
}

listNotifications();
