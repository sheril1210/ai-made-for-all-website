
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

async function findNotifById() {
    const targetId = 'f16b9529-524b-42a6-a71c-63945365cb94';
    console.log(`Searching for Notification ID: ${targetId}`);
    console.log(`URL: ${supabaseUrl}`);

    const { data: notification, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('id', targetId)
        .single();

    if (error) {
        console.error('Error/Not Found:', error.message);
    } else {
        console.log('FOUND Notification:');
        console.log(`- Title: ${notification.title}`);
        console.log(`- User: ${notification.user_id}`);
        console.log(`- Created: ${notification.created_at}`);
    }
}

findNotifById().catch(console.error);
