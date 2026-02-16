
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

async function checkSoftDelete() {
    const userId = '77a890a2-73a5-4efd-bd09-45bf159ba52f';
    console.log(`Checking deleted_at for ${userId}...`);

    const { data: notifications, error } = await supabase
        .from('notifications')
        .select('id, title, created_at, deleted_at')
        .eq('user_id', userId)
        .eq('notification_type', 'certificate_earned');

    if (error) {
        console.error('Error:', error);
    } else {
        console.log(`Found ${notifications.length} certificate notifications:`);
        notifications.forEach(n => {
            console.log(`- "${n.title}" DeletedAt: ${n.deleted_at === null ? 'NULL (Active)' : n.deleted_at}`);
        });
    }
}

checkSoftDelete().catch(console.error);
