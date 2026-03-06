
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
const envLocalPath = path.resolve(process.cwd(), '.env.local');
const envPath = path.resolve(process.cwd(), '.env');
dotenv.config({ path: envLocalPath });
dotenv.config({ path: envPath });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase URL or Service Role Key in environment variables.');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function resetAdminPassword() {
    const adminEmail = 'sherilaimadeforall@gmail.com';
    const newPassword = 'AdminPassword123!';

    console.log(`\n--- Resetting Admin Password for ${adminEmail} ---`);

    // 1. Find the user
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();

    if (listError) {
        console.error('❌ Error listing users:', listError.message);
        return;
    }

    const adminUser = users.find(u => u.email === adminEmail);

    if (!adminUser) {
        console.error(`❌ Could not find user with email: ${adminEmail}`);
        console.log('Available users:', users.map(u => u.email).join(', '));
        return;
    }

    console.log(`✅ Found Admin User: ${adminUser.id}`);

    // 2. Update the password
    const { data: updatedUser, error: updateError } = await supabase.auth.admin.updateUserById(
        adminUser.id,
        {
            password: newPassword,
            email_confirm: true
        }
    );

    if (updateError) {
        console.error('❌ Error updating password:', updateError.message);
        return;
    }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🏆 ADMIN PASSWORD RESET SUCCESSFUL');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`📧 Email: ${adminEmail}`);
    console.log(`🔑 New Password: ${newPassword}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\nYou can now go back to the login page and use these credentials.');
}

resetAdminPassword().catch(console.error);
