import { createAdminClient } from './src/lib/supabase/server';
import * as dotenv from 'dotenv';
import path from 'path';

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function checkUser(email: string) {
    console.log(`Checking user: ${email}`);
    const supabase = createAdminClient();

    try {
        const { data, error } = await supabase.auth.admin.listUsers();
        if (error) {
            console.error('Error listing users:', error);
            return;
        }

        const user = data.users.find((u: any) => u.email === email);
        if (user) {
            console.log('✅ User found:', user.id);
            console.log('User metadata:', user.user_metadata);
        } else {
            console.log('❌ User not found in Supabase Auth.');
        }
    } catch (err) {
        console.error('Fatal error:', err);
    }
}

const targetEmail = process.argv[2] || 'i.sheril1210@gmail.com';
checkUser(targetEmail);
