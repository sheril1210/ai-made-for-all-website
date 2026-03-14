
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Create a mock of createAdminClient if necessary, but we'll use our own logic
async function testNotify() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  const userId = '0d6644f6-f4aa-4bd3-841d-942566ba8a9f'; // Author ID from previous step
  const payload = {
    userId,
    type: 'question_reply',
    title: 'New Reply to Your Question',
    body: 'Sheril replied to "Your test question title"',
    linkUrl: '/courses/test-course/qa/test-question',
  };

  console.log('Inserting notification...');
  const { data, error } = await supabase
    .from('notifications')
    .insert({
      user_id: payload.userId,
      notification_type: payload.type,
      title: payload.title,
      body: payload.body || null,
      link_url: payload.linkUrl || null,
    })
    .select('id')
    .single();

  if (error) {
    console.error('Failed to create notification:', error.message, error);
  } else {
    console.log('Notification created successfully! ID:', data.id);
  }
}

testNotify();
