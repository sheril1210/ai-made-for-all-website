
import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const supabase = createClient(url, key);

const USER_ID = 'd2642c93-1b04-4556-aa8d-726419afcbde';

async function run() {
    const results: any = {};

    const { data: enrollments } = await supabase.from('enrollments').select('*').eq('user_id', USER_ID);
    results.enrollments = enrollments;

    const { data: aggregates } = await supabase.from('real_time_aggregates').select('*').eq('user_id', USER_ID);
    results.aggregates = aggregates;

    const { data: courses } = await supabase.from('courses').select('id, title, slug, created_by').is('deleted_at', null);
    results.courses = courses;

    fs.writeFileSync('scripts/investigation_results.json', JSON.stringify(results, null, 2));
    console.log('Results saved.');
}

run();
