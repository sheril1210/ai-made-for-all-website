
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing environment variables. Make sure .env is present.');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function resetProgress() {
    const userId = '77a890a2-73a5-4efd-bd09-45bf159ba52f'; // Manoj
    const courseId = 'a6333cbc-a538-4f54-8f18-7ba87d61a8b8'; // Fundamentals of AI

    console.log(`Resetting progress for user ${userId}...`);

    // 1. Delete Certificates
    const { error: cError } = await supabase
        .from('certificates')
        .delete()
        .eq('user_id', userId)
        .eq('course_id', courseId);

    if (cError) console.error('Error deleting certificate:', cError);
    else console.log('Deleted existing certificates.');

    // 2. Delete Notifications (All of them to be clean)
    const { error: nError } = await supabase
        .from('notifications')
        .delete()
        .eq('user_id', userId);

    if (nError) console.error('Error deleting notifications:', nError);
    else console.log('Deleted all notifications.');

    console.log('Reset complete. You can now re-complete the course/assessment.');
}

resetProgress();
