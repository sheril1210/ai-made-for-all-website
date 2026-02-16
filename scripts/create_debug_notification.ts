
import { createClient } from '@supabase/supabase-js';

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const supabase = createClient(url, key);

async function createDebugNotif() {
    const userId = '77a890a2-73a5-4efd-bd09-45bf159ba52f';
    console.log(`Creating debug notification for ${userId}...`);

    const { data, error } = await supabase
        .from('notifications')
        .insert({
            user_id: userId,
            notification_type: 'system',
            title: 'DEBUG: CAN YOU SEE ME? ' + new Date().toISOString(),
            body: 'If you see this, you are connected to the correct database.',
            read_at: null,
            created_at: new Date().toISOString()
        })
        .select()
        .single();

    if (error) console.error(error);
    else console.log('Created notification:', data.id);
}

createDebugNotif();
