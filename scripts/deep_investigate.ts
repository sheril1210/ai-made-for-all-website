
import { createClient } from '@supabase/supabase-js';

// Hardcoded credentials to be safe
const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const supabase = createClient(url, key);

async function investigate() {
    const userId = '77a890a2-73a5-4efd-bd09-45bf159ba52f';
    const unknownId = 'f16b9529-524b-42a6-a71c-63945365cb94';

    console.log('1. Checking User Metadata for 77a890a2...');
    const { data: { user }, error: uError } = await supabase.auth.admin.getUserById(userId);
    if (uError) console.error('Error fetching user:', uError);
    else {
        console.log('Email:', user?.email);
        console.log('Metadata:', JSON.stringify(user?.user_metadata, null, 2));
    }

    console.log(`2. Searching NOTIFICATIONS for ID ${unknownId}...`);
    const { data: notif, error: nError } = await supabase
        .from('notifications')
        .select('*')
        .eq('id', unknownId)
        .maybeSingle();

    if (notif) {
        console.log('FOUND in Notifications!');
        console.log(notif);
    } else {
        console.log('Not found in Notifications.');
    }

    console.log(`3. Searching PROFILES/USERS for ID ${unknownId}...`);
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', unknownId).maybeSingle();
    if (profile) console.log('FOUND in Profiles:', profile);

    const { data: { user: u2 } } = await supabase.auth.admin.getUserById(unknownId);
    if (u2) console.log('FOUND in Auth Users:', u2.email);

    console.log(`4. Searching COURSES for ID ${unknownId}...`);
    const { data: course } = await supabase.from('courses').select('title').eq('id', unknownId).maybeSingle();
    if (course) console.log('FOUND in Courses:', course);
}

investigate();
