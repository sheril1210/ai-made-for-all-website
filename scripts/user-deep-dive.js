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

async function checkDetails(email) {
    console.log(`Checking details for: ${email}`);

    // 1. Precise Auth Check
    console.log('1. Auth Lookup (listUsers search)...');
    try {
        const { data: { users }, error: authError } = await supabase.auth.admin.listUsers();
        if (authError) {
            console.error('Auth Error:', authError);
        } else {
            const authUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
            if (authUser) {
                console.log('✅ Found in Auth:', authUser.id);
                console.log('Auth User Data:', JSON.stringify(authUser, null, 2));
            } else {
                console.log('❌ NOT found in Auth list.');
            }
        }
    } catch (e) {
        console.error('Auth catch:', e);
    }

    // 2. Profiles Check
    console.log('\n2. Profiles Count...');
    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('*', { count: 'exact' })
            .eq('email', email);

        if (error) {
            console.error('Error counting profiles:', error);
        } else {
            console.log(`Found ${data.length} profile rows for this email.`);
            if (data && data.length > 0) {
                console.log('\n3. Sample Profile Data (first 2):');
                console.log(JSON.stringify(data.slice(0, 2), null, 2));
            }
        }
    } catch (e) {
        console.error('Profile catch:', e);
    }
}

const targetEmail = process.argv[2] || 'i.sheril1210@gmail.com';
checkDetails(targetEmail);
