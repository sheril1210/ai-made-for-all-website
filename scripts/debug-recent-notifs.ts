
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

async function listRecent() {
    console.log('--- Recent Notifications (All Users) ---');
    const { data: notifs, error } = await supabase
        .from('notifications')
        .select('*, profiles(full_name, email)')
        .order('created_at', { ascending: false })
        .limit(20);

    if (error) {
        console.error(error);
        return;
    }

    notifs?.forEach(n => {
        const user = n.profiles as any;
        console.log(`[${n.created_at}] To: ${user?.full_name || 'Unknown'} (${n.user_id}) - ${n.title}`);
    });
}

listRecent().catch(console.error);
