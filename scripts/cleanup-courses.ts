
import { createClient } from '@supabase/supabase-js';

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const supabase = createClient(url, key);

const ADMIN_ID = 'd2642c93-1b04-4556-aa8d-726419afcbde';
const COURSES_TO_UPDATE = [
    'introduction-to-ai',
    'data-science',
    'unsupervised-learning-fundamentals',
    'neural-networks',
    'fundamentals-of-ai'
];
const COURSES_TO_DELETE = [
    'machine-learning-algorithms',
    'model-performance-issues'
];

async function cleanup() {
    console.log('Starting cleanup...');

    // 1. Update ownership of legitimate courses
    console.log('Updating ownership for core courses...');
    const { error: updateError } = await supabase
        .from('courses')
        .update({ created_by: ADMIN_ID })
        .in('slug', COURSES_TO_UPDATE);

    if (updateError) {
        console.error('Error updating courses:', updateError);
        return;
    }
    console.log('Ownership updated.');

    // 2. Delete assistant-created courses
    console.log('Deleting assistant-created courses...');
    const { error: deleteError } = await supabase
        .from('courses')
        .delete()
        .in('slug', COURSES_TO_DELETE);

    if (deleteError) {
        console.error('Error deleting courses:', deleteError);
        return;
    }
    console.log('Courses deleted.');

    console.log('Cleanup complete.');
}

cleanup();
