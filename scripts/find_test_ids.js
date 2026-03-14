
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function findTestData() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  console.log('Finding a question to test...');
  const { data: questions, error: qError } = await supabase
    .from('qa_questions')
    .select('id, user_id, title, course_id')
    .limit(1);

  if (qError || !questions || questions.length === 0) {
    console.error('No questions found.');
    return;
  }

  const question = questions[0];
  console.log(`Found Question: ${question.id} | Author: ${question.user_id}`);

  console.log('Finding another user to be the replier...');
  const { data: users, error: uError } = await supabase
    .from('profiles')
    .select('id, full_name')
    .neq('id', question.user_id)
    .limit(1);

  if (uError || !users || users.length === 0) {
    console.error('No other users found.');
    return;
  }

  const replier = users[0];
  console.log(`Found Replier: ${replier.id} (${replier.full_name})`);

  console.log('\nCommand to run reproduction:');
  console.log(`node scripts/reproduce_notification_v2.js ${question.id} ${replier.id} ${question.user_id}`);
}

findTestData();
