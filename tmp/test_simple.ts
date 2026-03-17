
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

async function test() {
  // 1. Find user with unread
  const { data: unread } = await supabase.from('notifications').select('user_id').eq('read', false).limit(1);
  if (!unread?.length) return console.log('No unread found');
  const uid = unread[0].user_id;
  console.log('Testing User:', uid);

  // 2. Count before
  const { count: before } = await supabase.from('notifications').select('*', { count: 'exact', head: true }).eq('user_id', uid).eq('read', false);
  console.log('Unread before:', before);

  // 3. RPC
  const { error } = await supabase.rpc('mark_all_notifications_read', { p_user_id: uid });
  if (error) return console.error('RPC Error:', error);
  console.log('RPC called successfully');

  // 4. Count after
  const { count: after } = await supabase.from('notifications').select('*', { count: 'exact', head: true }).eq('user_id', uid).eq('read', false);
  console.log('Unread after:', after);
}
test();
