
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function checkSchema() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  console.log('Checking for qa_follows table...');
  const { error: followsError } = await supabase
    .from('qa_follows')
    .select('id')
    .limit(1);
  
  if (followsError) {
    console.error('qa_follows table check failed:', followsError.message);
  } else {
    console.log('qa_follows table exists!');
  }

  console.log('Checking for qa_notifications column in notification_preferences...');
  const { data: prefs, error: prefsError } = await supabase
    .from('notification_preferences')
    .select('qa_notifications')
    .limit(1);

  if (prefsError) {
    console.error('notification_preferences.qa_notifications check failed:', prefsError.message);
  } else {
    console.log('notification_preferences.qa_notifications column exists!');
  }
}

checkSchema();
