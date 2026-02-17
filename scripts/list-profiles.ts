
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

async function listBios() {
    console.log('--- Listing User Profiles ---');
    // Select only columns we know exist or likely exist. Schema usually has id, full_name.
    const { data: users, error } = await supabase.from('profiles').select('id, full_name');

    if (error) {
        console.error('Error fetching profiles:', JSON.stringify(error, null, 2));
        return;
    }

    console.log(`Found ${users?.length} profiles.`);
    users?.forEach(u => {
        console.log(`- ${u.full_name} (${u.id})`);
    });
}

listBios().catch(console.error);
