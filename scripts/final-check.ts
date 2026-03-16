
import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const supabase = createClient(url, key);

async function check() {
    const { data: courses } = await supabase.from('courses').select('*').is('deleted_at', null);
    fs.writeFileSync('scripts/final_check.json', JSON.stringify(courses, null, 2));
    console.log('Final check saved.');
}

check();
