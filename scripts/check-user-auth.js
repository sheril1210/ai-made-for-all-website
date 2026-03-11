const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkUser(email) {
    console.log(`Checking user: ${email}`);

    // 1. Check Auth
    const { data: { users }, error: authError } = await supabase.auth.admin.listUsers();
    if (authError) {
        console.error('Error listing users:', authError);
        return;
    }

    const user = users.find(u => u.email?.toLowerCase() === email.toLowerCase());
    if (!user) {
        console.log('User not found in Supabase Auth');
        return;
    }

    console.log('--- Auth Data ---');
    console.log('ID:', user.id);
    console.log('Email Confirmed At:', user.email_confirmed_at);
    console.log('Last Sign In At:', user.last_sign_in_at);
    console.log('Banned Until:', user.banned_until);
    console.log('Raw App Metadata:', JSON.stringify(user.app_metadata, null, 2));

    // 2. Check Profile
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

    if (profileError) {
        console.error('Error fetching profile:', profileError);
    } else {
        console.log('--- Profile Data ---');
        console.log('Account Status:', profile.account_status);
        console.log('Deleted At:', profile.deleted_at);
    }

    // 3. Check Roles
    const { data: roles, error: rolesError } = await supabase
        .from('profile_roles')
        .select('*, roles(name)')
        .eq('user_id', user.id);

    if (rolesError) {
        console.error('Error fetching roles:', rolesError);
    } else {
        console.log('--- Roles ---');
        roles?.forEach(r => console.log(`Role: ${r.roles?.name}`));
    }
}

const emailToCheck = process.argv[2];
if (!emailToCheck) {
    console.error('Please provide an email address as an argument');
} else {
    checkUser(emailToCheck).catch(console.error);
}
