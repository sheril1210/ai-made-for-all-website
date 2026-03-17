
const { createClient } = require('@supabase/supabase-js');

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';

const supabase = createClient(url, key);

async function testNotification() {
  console.log('Testing notification creation...');
  
  // Create a test notification for a known user (I'll use the teacher's ID or a dummy)
  // From previous output, I saw a shared_by ID: d073abd7-3a03-4937-a6da-4813fc19fab9
  const testUserId = 'd073abd7-3a03-4937-a6da-4813fc19fab9'; 
  
  const { data, error } = await supabase
    .from('notifications')
    .insert({
      user_id: testUserId,
      type: 'system',
      title: 'Diagnostic Test Notification',
      message: 'This is a test notification to verify the system is working.',
      read: false
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating notification:', error);
  } else {
    console.log('Notification created successfully:', data.id);
  }
}

testNotification();
