
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    fs.writeFileSync('db-results.txt', 'Missing Supabase environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkQuestions() {
    let output = '=== Database Check with User IDs ===\n\n';

    // Find a user who has a pending question
    const { data: pendingQuestions } = await supabase
        .from('qa_questions')
        .select('user_id, title, status')
        .eq('status', 'pending_moderation')
        .limit(1);

    if (!pendingQuestions || pendingQuestions.length === 0) {
        output += 'No pending questions found to test with.\n';
        fs.writeFileSync('db-results.txt', output);
        return;
    }

    const testUser = pendingQuestions[0].user_id;
    const testTitle = pendingQuestions[0].title;
    const keyword = testTitle.split(' ')[0]; // Use first word as keyword

    output += `Testing for User ID: ${testUser}\n`;
    output += `Target Question: "${testTitle}"\n`;
    output += `Keyword: "${keyword}"\n\n`;

    // 1. Test search WITHOUT user ID (should return nothing if pending)
    let query1 = supabase
        .from('qa_questions')
        .select('id, title, status')
        .eq('status', 'approved') // Simulated default behavior
        .or(`title.ilike.%${keyword}%,body.ilike.%${keyword}%`);

    const { data: res1 } = await query1;
    output += 'Search Results (Approved Only):\n';
    output += JSON.stringify(res1, null, 2) + '\n\n';

    // 2. Test search WITH user ID (should return the pending question)
    let query2 = supabase
        .from('qa_questions')
        .select('id, title, status')
        .or(`status.eq.approved,user_id.eq.${testUser}`)
        .or(`title.ilike.%${keyword}%,body.ilike.%${keyword}%`);

    const { data: res2 } = await query2;
    output += 'Search Results (Approved OR Own Pending):\n';
    output += JSON.stringify(res2, null, 2) + '\n';

    fs.writeFileSync('db-results.txt', output);
    console.log('Results written to db-results.txt');
}

checkQuestions();
