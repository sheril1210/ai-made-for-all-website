
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function createTestUser() {
    const email = `testuser_${Date.now()}@example.com`;
    const password = 'Password123!';

    console.log(`Creating user: ${email}`);

    const { data: userData, error: userError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: 'Test Viewer' }
    });

    if (userError) {
        console.error('Error creating user:', userError);
        return;
    }

    const userId = userData.user.id;
    console.log(`User created with ID: ${userId}`);

    // Create student profile
    const { error: profileError } = await supabase.from('profiles').insert({
        id: userId,
        full_name: 'Test Viewer',
        account_status: 'active'
    });

    if (profileError) {
        console.error('Error creating profile:', profileError);
    } else {
        console.log('Profile created.');
    }

    const { error: studentError } = await supabase.from('students').insert({
        id: userId,
        age_group: '21-25'
    });

    if (studentError) {
        console.error('Error creating student:', studentError);
    } else {
        console.log('Student record created.');
    }

    // Assign student role
    const { data: roleData } = await supabase.from('roles').select('id').eq('name', 'student').single();
    if (roleData) {
        const { error: roleError } = await supabase.from('profile_roles').insert({
            user_id: userId,
            role_id: roleData.id
        });
        if (roleError) console.error('Error assigning role:', roleError);
        else console.log('Student role assigned.');
    }
}

createTestUser();
