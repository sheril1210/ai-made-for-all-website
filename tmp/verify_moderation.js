
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function verify() {
  console.log('--- Verifying Moderation Analytics Logic ---');
  
  // 1. Check Flag counts
  const { count: totalFlags, error: fError } = await supabase.from('qa_flags').select('id', { count: 'exact', head: true });
  const { count: pendingFlags } = await supabase.from('qa_flags').select('id', { count: 'exact', head: true }).eq('status', 'pending');
  const { count: resolvedFlags } = await supabase.from('qa_flags').select('id', { count: 'exact', head: true }).neq('status', 'pending');
  
  console.log('Flags:', { totalFlags, pendingFlags, resolvedFlags, error: fError });

  // 2. Check Moderation Logs and mapping
  const { data: logs, error: lError } = await supabase
    .from('moderation_log')
    .select(`
      id,
      moderator:profiles(id, full_name),
      action,
      reason,
      created_at
    `)
    .limit(5);
  
  console.log('\n--- Moderation Logs (Mapping Check) ---');
  if (lError) console.error('Log Error:', lError);
  else {
    logs.forEach(log => {
      console.log(`Action: ${log.action}, Moderator: ${log.moderator?.full_name || 'System'}, Reason: ${log.reason}`);
    });
  }

  // 3. Check Moderator Stats logic
  const { data: mods, error: mError } = await supabase
    .from('profiles')
    .select(`
      id, 
      full_name, 
      profile_roles!inner(
        role:roles!inner(name)
      )
    `)
    .is('profile_roles.deleted_at', null);
  
  console.log('\n--- Active Moderators ---');
  if (mError) console.error('Mod Error:', mError);
  else {
    console.log(`Found ${mods.length} moderators`);
  }
}

verify().catch(console.error);
