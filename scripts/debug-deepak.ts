
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

const envPath = path.resolve(__dirname, '../.env');
const envLocalPath = path.resolve(__dirname, '../.env.local');
dotenv.config({ path: envPath });
dotenv.config({ path: envLocalPath });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) process.exit(1);

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDeepakParams() {
    const userId = '0d6644f6-f4aa-4bd3-841d-942566ba8a9f'; // deepak
    console.log(`Checking notifications for deepak (${userId})...`);

    const { data: notifications, error: notifError } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(10);

    if (notifError) {
        console.error('Error fetching notifications:', notifError);
        return;
    }

    console.log(`\nFound ${notifications?.length || 0} recent notifications:`);
    notifications?.forEach(n => {
        console.log(`[${n.created_at}] [${n.notification_type}] ${n.title}`);
    });
}

checkDeepakParams().catch(console.error);
