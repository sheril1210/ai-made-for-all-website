
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl!, supabaseKey!);

async function debugNotifications() {
  console.log('Testing Notifications RPC...');
  
  // 1. Get a user with unread notifications
  const { data: unreadNotifications, error: fetchError } = await supabase
    .from('notifications')
    .select('user_id, id, title, read')
    .eq('read', false)
    .limit(5);
    
  if (fetchError) {
    console.error('Error fetching unread notifications:', fetchError);
    return;
  }
  
  if (!unreadNotifications || unreadNotifications.length === 0) {
    console.log('No unread notifications found to test with.');
    return;
  }
  
  const targetUserId = unreadNotifications[0].user_id;
  console.log(`Targeting User ID: ${targetUserId} with ${unreadNotifications.length} samples.`);
  
  // 2. Call the RPC
  console.log('Calling mark_all_notifications_read...');
  const { error: rpcError } = await supabase.rpc('mark_all_notifications_read', {
    p_user_id: targetUserId,
  });
  
  if (rpcError) {
    console.error('RPC Error:', rpcError);
  } else {
    console.log('RPC Call successful (returned null/void).');
  }
  
  // 3. Verify changes
  const { data: verifiedData, error: verifyError } = await supabase
    .from('notifications')
    .select('id, read')
    .eq('user_id', targetUserId)
    .in('id', unreadNotifications.map(n => n.id));
    
  if (verifyError) {
    console.error('Error verifying data:', verifyError);
  } else {
    console.log('Verification Results:');
    verifiedData?.forEach(n => {
      console.log(`Notification ${n.id}: read=${n.read}`);
    });
    
    const allRead = verifiedData?.every(n => n.read === true);
    console.log(`All marked as read: ${allRead}`);
  }
}

debugNotifications().catch(console.error);
