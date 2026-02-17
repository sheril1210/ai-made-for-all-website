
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

async function fixAuth() {
    const userId = '77a890a2-73a5-4efd-bd09-45bf159ba52f';
    const email = 'saranya@example.com';

    console.log(`Checking Auth for ${userId}...`);

    const { data: existing, error: getError } = await supabase.auth.admin.getUserById(userId);

    if (existing?.user) {
        console.log('User ALREADY EXISTS in Auth.');
        return;
    }

    if (getError && getError.message !== 'User not found') {
        console.log('Get User Error:', getError.message);
    }

    console.log('Creating User...');
    const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
        email: email,
        id: userId,
        password: 'Password123!',
        email_confirm: true,
        user_metadata: { full_name: 'Saranya' }
    });

    if (createError) {
        console.error('Create Failed:', createError);
    } else {
        console.log('User Created Successfully:', newUser.user?.id);
    }
}

fixAuth().catch(console.error);
