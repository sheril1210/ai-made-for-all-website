
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

async function checkRLS() {
    console.log('--- Checking RLS for Notifications ---');
    const testUserId = '0d6644f6-f4aa-4bd3-841d-942566ba8a9f'; // deepak
    const testUserEmail = 'deepak@example.com';

    // 1. Verify notification exists as Admin
    console.log(`\n[Admin] Checking notifications for user ${testUserId}:`);
    const { data: adminData, error: adminError } = await supabaseAdmin
        .from('notifications')
        .select('id, title, user_id')
        .eq('user_id', testUserId)
        .order('created_at', { ascending: false })
        .limit(1);

    if (adminError) {
        console.error('[Admin] Error:', adminError);
        return;
    }

    if (!adminData || adminData.length === 0) {
        console.log('[Admin] No notifications found. RLS check not possible.');
        return;
    }

    console.log(`[Admin] Found notification: ${adminData[0].title} (${adminData[0].id})`);

    // 2. Simulate User Access (Requires signing in or mocking)
    // We'll sign in as the user if we can, or just inspect the policy definition via SQL if possible.
    // Since we don't have the user's password, we cannot truly sign in as them easily without resetting it.
    // However, we can try to "impersonate" if we had that ability, but Supabase doesn't support that easily for client queries.

    // Instead, let's look at the policy definition by querying pg_policies if accessible
    console.log('\n[Admin] Inspecting RLS Policies on "notifications" table:');

    // Note: We can't query pg_policies via postgrest easily unless exposing it. 
    // We will rely on our knowledge of the migration file for now, which said:
    // CREATE POLICY "Users can read their own notifications"
    //   ON notifications FOR SELECT
    //   USING (auth.uid() = user_id AND deleted_at IS NULL);

    // Let's verify if the record has deleted_at set?
    const { data: checkDeleted } = await supabaseAdmin
        .from('notifications')
        .select('deleted_at')
        .eq('id', adminData[0].id)
        .single();

    console.log(`[Admin] Notification deleted_at: ${checkDeleted?.deleted_at}`);

    if (checkDeleted?.deleted_at) {
        console.error('ALERT: Notification is marked as deleted! User cannot see it.');
    } else {
        console.log('Notification is NOT deleted. User *should* see it if RLS is correct.');
    }

    // 3. User Preferences Check
    console.log('\n[Admin] Checking Notification Preferences:');
    const { data: prefs, error: prefsError } = await supabaseAdmin
        .from('notification_preferences')
        .select('*')
        .eq('user_id', testUserId)
        .single();

    if (prefsError) {
        console.error('Error fetching preferences:', prefsError);
    } else {
        console.log('Preferences:', prefs);
        if (prefs && prefs.certificate_earned === false) {
            console.error('ALERT: User has disabled "certificate_earned" notifications!');
        } else {
            console.log('User has enabled certificate notifications.');
        }
    }
}

checkRLS();
