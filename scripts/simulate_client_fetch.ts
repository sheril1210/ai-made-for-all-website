
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''; // Must use service key to simulate "logged in" access for specific user ID

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function simulateFetch() {
    console.log('--- Simulating Frontend Fetch (via Service Role) ---');
    const testUserId = '77a890a2-73a5-4efd-bd09-45bf159ba52f'; // User from screenshot (manoj)
    const limit = 10;
    const offset = 0;

    console.log(`Fetching notifications for user ${testUserId} with limit ${limit}, offset ${offset}...`);

    // Mimic useNotifications.ts query exactly
    const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', testUserId)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

    if (error) {
        console.error('Error fetching notifications:', error);
    } else {
        console.log(`Found ${data.length} notifications.`);
        data.forEach(n => {
            console.log(`- [${n.created_at}] ${n.title} (Type: ${n.notification_type})`);
        });
    }
}

simulateFetch();
