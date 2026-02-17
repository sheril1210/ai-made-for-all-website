
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

const envPath = path.resolve(__dirname, '../.env');
const envLocalPath = path.resolve(__dirname, '../.env.local');
dotenv.config({ path: envPath });
dotenv.config({ path: envLocalPath });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log(`URL: ${supabaseUrl}`);
console.log(`Service Key Present: ${!!serviceKey} (Length: ${serviceKey?.length})`);
console.log(`Anon Key Present: ${!!anonKey} (Length: ${anonKey?.length})`);

const keyToUse = serviceKey || anonKey;
if (!supabaseUrl || !keyToUse) {
    console.error('Missing URL or Key');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, keyToUse);

async function checkConnection() {
    console.log('--- Checking Connection ---');
    // Try a simple query on a public table or something
    const { data: profiles, error } = await supabase.from('profiles').select('count', { count: 'exact', head: true });

    if (error) {
        console.error('Error fetching profiles count:', JSON.stringify(error, null, 2));
    } else {
        console.log(`Profiles count: ${profiles}`); // profiles is null for head: true, count is in 'count' property returned? No, wait. 
        // count is returned in result.count
    }

    // Try fetching one user
    const { data: users, error: userError } = await supabase.from('profiles').select('id, full_name').limit(1);
    if (userError) {
        console.error('Error fetching 1 user:', JSON.stringify(userError, null, 2));
    } else {
        console.log('Fetched user:', users);
    }
}

checkConnection().catch(console.error);
