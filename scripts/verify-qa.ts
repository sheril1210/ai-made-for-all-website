import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl!, supabaseKey!);

async function verifyQa() {
    console.log('--- QA Verification Script ---');

    // 1. Find pending replies
    const { data: pendingReplies, error: pendingError } = await supabase
        .from('qa_replies')
        .select('id, body, question_id, status')
        .eq('status', 'pending_moderation');

    if (pendingError) {
        console.error('Error fetching pending replies:', pendingError);
        return;
    }

    console.log(`Found ${pendingReplies?.length || 0} pending replies.`);

    if (pendingReplies && pendingReplies.length > 0) {
        // 2. Approve the first pending reply to test visibility
        const replyToApprove = pendingReplies[0];
        console.log(`Approving reply: "${replyToApprove.body.substring(0, 30)}..."`);

        const { error: approveError } = await supabase
            .from('qa_replies')
            .update({ status: 'approved' })
            .eq('id', replyToApprove.id);

        if (approveError) {
            console.error('Error approving reply:', approveError);
        } else {
            console.log('Reply approved successfully!');

            // 3. Check question reply count
            const { data: question } = await supabase
                .from('qa_questions')
                .select('id, title, reply_count')
                .eq('id', replyToApprove.question_id)
                .single();

            console.log(`Question "${question?.title}" now has reply_count: ${question?.reply_count}`);
        }
    }

    console.log('--- Verification Complete ---');
    console.log('Please refresh your browser and check the "REPLIES" section.');
}

verifyQa().catch(console.error);
