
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

async function listAll() {
    const { data: users, error } = await supabase.from('profiles').select('id, full_name, email');
    if (error) {
        console.error(error);
        return;
    }
    console.log(`Verified ${users?.length} users.`);
    users?.forEach(u => console.log(`- ${u.full_name} (${u.email}) [${u.id}]`));
}

listAll().catch(console.error);
