
import { createAdminClient } from './src/lib/supabase/server';
import { syncCompletionState } from './src/lib/actions/completion-logic';

async function testAutomatedNotification() {
    const supabase = createAdminClient();
    
    // Replace with actual test user and course IDs if possible, 
    // or we can just mock the behavior.
    const testUserId = '...'; 
    const testCourseId = '...';

    console.log('Testing syncCompletionState...');
    await syncCompletionState(testUserId, testCourseId);
    console.log('Done.');
}
