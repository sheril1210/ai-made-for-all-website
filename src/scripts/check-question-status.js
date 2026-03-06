
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkQuestion() {
    const questionId = 'a5d14a1a-e0a5-4b9f-8116-8226ae80a239';
    console.log(`Checking details for questionId: ${questionId}`);

    const { data, error } = await supabase
        .from('qa_questions')
        .select('*')
        .eq('id', questionId)
        .single();

    if (error) {
        console.error('Error:', error);
    } else {
        console.log('Result:', {
            id: data.id,
            status: data.status,
            deleted_at: data.deleted_at,
            course_id: data.course_id,
            user_id: data.user_id
        });
    }
}

checkQuestion();
