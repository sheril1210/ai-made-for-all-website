
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function debugFetch() {
    const questionId = 'a5d14a1a-e0a5-4b9f-8116-8226ae80a239';
    console.log(`Debugging fetch for questionId: ${questionId}`);

    const { data, error } = await supabase
        .from('qa_questions')
        .select(`
          id, title, body, status, upvotes, reply_count, is_answered,
          created_at, updated_at, course_id, module_id, user_id,
          user:profiles(id, username:full_name, avatar_url),
          module:modules(id, title)
        `)
        .eq('id', questionId)
        // .is('deleted_at', null) // Commenting out to see if it makes a difference
        .single();

    if (error) {
        console.error('Fetch Error:', error);

        // Try without joins to isolate
        console.log('\nRetrying without joins...');
        const { data: simpleData, error: simpleError } = await supabase
            .from('qa_questions')
            .select('*')
            .eq('id', questionId)
            .single();

        if (simpleError) {
            console.error('Simple Fetch Error:', simpleError);
        } else {
            console.log('Simple Fetch Success:', simpleData);
        }
    } else {
        console.log('Fetch Success:', data);
    }
}

debugFetch();
