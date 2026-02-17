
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

async function testInsert() {
    const userId = '77a890a2-73a5-4efd-bd09-45bf159ba52f';
    console.log(`Testing Notification Insert for ${userId}...`);

    const { data, error } = await supabase.from('notifications').insert({
        user_id: userId,
        type: 'system',
        title: 'Test Notification from Debug',
        body: 'If you see this, the user exists.',
        created_at: new Date().toISOString(),
    }).select();

    if (error) {
        console.error('Insert Failed:', error);
    } else {
        console.log('Insert Succeeded:', data);
    }
}

testInsert().catch(console.error);
