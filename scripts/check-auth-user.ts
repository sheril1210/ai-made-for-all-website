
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

async function checkAuthUser() {
    const userId = '77a890a2-73a5-4efd-bd09-45bf159ba52f';
    console.log(`Checking Auth User: ${userId}`);

    const { data, error } = await supabase.auth.admin.getUserById(userId);

    if (error) {
        console.error('Error fetching auth user:', error);
    } else {
        console.log('Auth User Found:', data.user ? 'YES' : 'NO');
        if (data.user) {
            console.log('Email:', data.user.email);
            console.log('ID:', data.user.id);
        }
    }
}

checkAuthUser().catch(console.error);
