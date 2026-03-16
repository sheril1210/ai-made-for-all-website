
import { createClient } from '@supabase/supabase-js';

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const supabase = createClient(url, key);

const ADMIN_ID = 'd2642c93-1b04-4556-aa8d-726419afcbde';
const SLUGS_TO_DELETE = [
    'introduction-to-ai',
    'data-science',
    'unsupervised-learning-fundamentals',
    'neural-networks',
    'machine-learning-algorithms',
    'model-performance-issues'
];

async function finalCleanup() {
    console.log('Final Purge Starting...');

    // 1. Delete all non-legitimate courses
    const { error: deleteError } = await supabase
        .from('courses')
        .delete()
        .in('slug', SLUGS_TO_DELETE);
    
    if (deleteError) {
        console.error('Error deleting courses:', deleteError);
    } else {
        console.log('✅ Deleted AI-generated courses.');
    }

    // 2. Clean up "Fundamentals of AI" skills to remove redundancy
    const { error: updateError } = await supabase
        .from('courses')
        .update({
            tags: ['AI Ethics', 'Prompt Engineering', 'Generative AI Overview'],
            course_metadata: {
                skills: ['AI Ethics', 'Prompt Engineering', 'Generative AI Overview'],
                category: 'AI Fundamentals'
            },
            created_by: ADMIN_ID
        })
        .eq('slug', 'fundamentals-of-ai');

    if (updateError) {
        console.error('Error updating core course:', updateError);
    } else {
        console.log('✅ Cleaned up core course skills.');
    }

    console.log('Final Purge Complete.');
}

finalCleanup();
