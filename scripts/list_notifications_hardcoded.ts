
import { createClient } from '@supabase/supabase-js';

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';

const supabase = createClient(url, key);

async function listNotifications() {
    console.log('Searching for notification ID f16b9529...');
    const { data: idNotif, error: iError } = await supabase
        .from('notifications')
        .select('*')
        .ilike('id::text', 'f16b9529%');

    if (iError) console.error(iError);
    else {
        console.log(`Found ${idNotif.length} matching notifications:`);
        idNotif.forEach(n => {
            console.log(`User: ${n.user_id} | Title: ${n.title} | ID: ${n.id} | Type: ${n.notification_type}`);
        });
    }
}

listNotifications();
