const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

// Load .env.local
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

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

async function debugReset(email) {
    console.log(`--- Debugging Reset for ${email} ---`);

    try {
        // 1. Check if user exists
        console.log('1. Checking user existence...');
        const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();

        if (listError) {
            console.error('Error listing users:', listError);
            return;
        }

        const user = users.find(u => u.email === email);
        if (!user) {
            console.error(`❌ User ${email} NOT found in Supabase Auth.`);
            return;
        }
        console.log(`✅ User found: ${user.id}`);

        // 2. Generate Link
        console.log('2. Generating recovery link...');
        const { data: linkData, error: linkError } = await supabase.auth.admin.generateLink({
            type: 'recovery',
            email: email,
            options: {
                redirectTo: `${siteUrl}/update-password`,
            },
        });

        if (linkError) {
            console.error('❌ Error generating link:', linkError);
            return;
        }

        if (linkData?.properties?.action_link) {
            console.log('✅ Link generated successfully!');
            console.log('URL:', linkData.properties.action_link);
            console.log('--- End of Debug ---');
        } else {
            console.warn('⚠️ No action_link in response.');
            console.log('Response:', JSON.stringify(linkData));
        }
    } catch (err) {
        console.error('Fatal error:', err);
    }
}

const targetEmail = process.argv[2] || 'i.sheril1210@gmail.com';
debugReset(targetEmail);
