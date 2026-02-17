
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

async function searchGlobal() {
    console.log('Searching GLOBALLY for "Assessment Graded"...');
    console.log('URL:', supabaseUrl);

    // Filter by partial title
    const { data: notifications, error } = await supabase
        .from('notifications')
        .select('*')
        .ilike('title', '%Assessment Graded%')
        .limit(20);

    if (error) {
        console.error('Error:', error);
    } else {
        console.log(`Found ${notifications.length} matching notifications (Global Search).`);
        notifications.forEach(n => {
            console.log(`- [${n.id}] User: ${n.user_id} | Title: ${n.title} | Created: ${n.created_at}`);
        });
    }

    // Also check total count of notifications
    const { count, error: countError } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true });

    console.log(`Total Notifications in DB: ${count}`);
}

searchGlobal().catch(console.error);
