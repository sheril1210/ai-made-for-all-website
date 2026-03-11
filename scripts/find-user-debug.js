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

async function findUser(email) {
    console.log(`Searching for user: ${email}`);
    try {
        // Try listUsers with filter or just list all and find (since we saw many earlier)
        const { data: { users }, error } = await supabase.auth.admin.listUsers();

        if (error) {
            console.error('Error listing users:', error);
            return;
        }

        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

        if (user) {
            console.log('✅ Found User in Auth:');
            console.log(JSON.stringify(user, null, 2));
        } else {
            console.log('❌ User NOT found in Auth list.');
            console.log(`Total users in list: ${users.length}`);

            // Check if it exists in the profiles table but not Auth
            console.log('\nChecking profiles table...');
            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('*')
                .eq('email', email)
                .maybeSingle();

            if (profileError) {
                console.error('Error checking profiles:', profileError);
            } else if (profile) {
                console.log('⚠️ Found User in PROFILES but not in AUTH:');
                console.log(JSON.stringify(profile, null, 2));
            } else {
                console.log('❌ User NOT found in profiles table either.');
            }
        }
    } catch (err) {
        console.error('Fatal error:', err);
    }
}

const targetEmail = process.argv[2] || 'i.sheril1210@gmail.com';
findUser(targetEmail);
