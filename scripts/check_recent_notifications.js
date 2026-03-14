
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function checkNotifications() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  console.log('Fetching 10 most recent notifications...');
  const { data: notifications, error } = await supabase
    .from('notifications')
    .select(`
      id,
      user_id,
      notification_type,
      title,
      body,
      created_at,
      user:profiles!user_id(full_name)
    `)
    .order('created_at', { ascending: false })
    .limit(10);
  
  if (error) {
    console.error('Error fetching notifications:', error.message);
  } else {
    if (notifications.length === 0) {
      console.log('No notifications found in the database.');
    } else {
      console.log('Recent Notifications:');
      notifications.forEach(n => {
        console.log(`[${n.created_at}] To: ${n.user?.full_name || n.user_id} | Type: ${n.notification_type} | Title: ${n.title}`);
      });
    }
  }
}

checkNotifications();
