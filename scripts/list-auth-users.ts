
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

async function listAuthUsers() {
    console.log(`Listing Auth Users...`);

    const { data, error } = await supabase.auth.admin.listUsers({ perPage: 10 });

    if (error) {
        console.error('Error fetching auth users:', error);
    } else {
        console.log(`Found ${data.users.length} users in Auth:`);
        data.users.forEach(u => console.log(`- ${u.email} (${u.id})`));
    }
}

listAuthUsers().catch(console.error);
