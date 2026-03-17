
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';

async function findVimal() {
    const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const { data: profiles, error } = await supabaseAdmin
        .from('profiles')
        .select('id, full_name, email')
        .or('full_name.ilike.%vimal%,email.ilike.%vimal%');

    if (error) {
        console.error('Error:', error);
        return;
    }

    console.log('--- FOUND PROFILES matching "vimal" ---');
    console.log(JSON.stringify(profiles, null, 2));

    for (const profile of profiles || []) {
        const { count: classes } = await supabaseAdmin
            .from('teacher_classes')
            .select('*', { count: 'exact', head: true })
            .eq('teacher_id', profile.id)
            .is('deleted_at', null);
        console.log(`Profile ${profile.full_name} (${profile.id}) has ${classes} classes.`);
    }
}

findVimal();
