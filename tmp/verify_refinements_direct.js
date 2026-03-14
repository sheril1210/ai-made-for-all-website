
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function verifyRefinements() {
  console.log('--- Verifying Refined Moderation Metrics (Direct DB Check) ---');
  
  // 1. Verify 30-day window for logs
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const { count: recentCount } = await supabase
    .from('moderation_log')
    .select('id', { count: 'exact', head: true })
    .gte('created_at', thirtyDaysAgo.toISOString());
  
  const { count: totalCount } = await supabase
    .from('moderation_log')
    .select('id', { count: 'exact', head: true });
    
  console.log('Log Counts:', { total: totalCount, last30Days: recentCount });

  // 2. Verify Deduplication and Activity Filter
  // Simulate getModeratorStats logic
  const { data: mods } = await supabase
    .from('profiles')
    .select(`
      id, 
      full_name, 
      profile_roles!inner(
        role:roles!inner(name)
      )
    `)
    .is('profile_roles.deleted_at', null);

  const activeModsMap = new Map();
  mods.forEach(m => {
    const roles = m.profile_roles.map(pr => pr.role.name);
    if (roles.includes('teacher') || roles.includes('admin')) {
      if (!activeModsMap.has(m.id)) {
        activeModsMap.set(m.id, {
          id: m.id,
          name: m.full_name,
          primaryRole: roles.includes('admin') ? 'admin' : 'teacher'
        });
      }
    }
  });

  const activeMods = Array.from(activeModsMap.values());
  console.log(`Active Moderators (Deduplicated): ${activeMods.length}`);

  const { data: logs } = await supabase
    .from('moderation_log')
    .select('moderator_id');

  const stats = activeMods.map(mod => {
    const modLogs = logs?.filter(l => l.moderator_id === mod.id) || [];
    return {
      ...mod,
      itemsReviewed: modLogs.length
    };
  }).filter(s => s.itemsReviewed > 0);

  console.log(`Mods with Activity: ${stats.length}`);
  stats.forEach(s => {
    console.log(`- ${s.name} (${s.primaryRole}): Items=${s.itemsReviewed}`);
  });
}

verifyRefinements().catch(console.error);
