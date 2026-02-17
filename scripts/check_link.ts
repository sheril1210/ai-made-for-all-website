
import { createClient } from '@supabase/supabase-js';

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const supabase = createClient(url, key);

async function checkLink() {
    const user1 = '77a890a2-73a5-4efd-bd09-45bf159ba52f';
    const user2 = 'e67efe08-1d22-4298-957e-18e8081c8f4a';

    console.log(`Checking link between ${user1} and ${user2}...`);

    // Check if user1 is parent of user2
    const { data: link1 } = await supabase.from('parent_child_links').select('*').eq('parent_id', user1).eq('child_id', user2);
    console.log(`Link (User1 Parent -> User2 Child): ${link1?.length}`);

    // Check if user2 is parent of user1
    const { data: link2 } = await supabase.from('parent_child_links').select('*').eq('parent_id', user2).eq('child_id', user1);
    console.log(`Link (User2 Parent -> User1 Child): ${link2?.length}`);
}

checkLink();
