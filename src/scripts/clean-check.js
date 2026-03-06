
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkQuestion() {
    const questionId = 'a5d14a1a-e0a5-4b9f-8116-8226ae80a239';
    const { data, error } = await supabase
        .from('qa_questions')
        .select('*')
        .eq('id', questionId)
        .single();

    if (error) {
        console.log('ERROR:', JSON.stringify(error, null, 2));
    } else {
        console.log('RECORD_START');
        console.log(JSON.stringify(data, null, 2));
        console.log('RECORD_END');
    }
}

checkQuestion();
