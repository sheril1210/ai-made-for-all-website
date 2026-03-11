const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
    console.error('Missing Supabase credentials in .env.local');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false,
    },
});

async function listAllUsers() {
    console.log('Listing all users in Supabase Auth...');
    try {
        const { data: { users }, error } = await supabase.auth.admin.listUsers();
        if (error) {
            console.error('Error listing users:', error);
            return;
        }

        console.log(`Total users: ${users.length}`);
        users.forEach(u => {
            console.log(`- ${u.email} (${u.id})`);
        });
    } catch (err) {
        console.error('Fatal error:', err);
    }
}

listAllUsers();
