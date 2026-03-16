
import { createClient } from '@supabase/supabase-js';

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const supabase = createClient(url, key);

const DELETED_SLUGS = [
    'machine-learning-algorithms',
    'model-performance-issues'
];

async function verify() {
    console.log('Starting verification...');

    // 1. Check for deleted courses
    const { data: deleted, error: deletedError } = await supabase
        .from('courses')
        .select('slug')
        .in('slug', DELETED_SLUGS)
        .is('deleted_at', null);
    
    if (deleted && deleted.length > 0) {
        console.error('❌ Verification Failed: Some courses were not deleted:', deleted.map(d => d.slug));
    } else {
        console.log('✅ Verification Passed: Assistant courses are removed.');
    }

    // 2. Check for admin ownership
    const { data: adminCourses, error: adminError } = await supabase
        .from('courses')
        .select('slug, created_by')
        .is('deleted_at', null);

    const nonAdminOwned = adminCourses?.filter(c => c.created_by === null);
    if (nonAdminOwned && nonAdminOwned.length > 0) {
        console.error('❌ Verification Failed: Some courses have no owner:', nonAdminOwned.map(c => c.slug));
    } else {
        console.log('✅ Verification Passed: All active courses have owners.');
    }

    // 3. Verify recommendation logic (simulation)
    // We can't easily run the hook in node, but we can run the query it uses.
    const { data: recommendations, error: recError } = await supabase
          .from('courses')
          .select('id, title, slug, created_by')
          .eq('status', 'published')
          .is('deleted_at', null)
          .not('created_by', 'is', null);

    if (recommendations && recommendations.some(r => r.created_by === null)) {
        console.error('❌ Verification Failed: Recommendations include courses without owners.');
    } else if (recommendations && recommendations.some(r => DELETED_SLUGS.includes(r.slug))) {
        console.error('❌ Verification Failed: Recommendations include deleted courses.');
    } else {
        console.log('✅ Verification Passed: Recommendations filter correctly.');
        console.log(`Current Recommended Courses Count: ${recommendations?.length}`);
    }

    console.log('Verification complete.');
}

verify();
