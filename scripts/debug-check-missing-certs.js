
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

async function checkData() {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  
  const { data: results, error } = await supabase.rpc('get_parent_dashboard_stats_debug');
  // Wait, RPC might not exist. Let's just do query.

  const { data: aggregates } = await supabase.from('real_time_aggregates').select('user_id, course_id, current_progress_percentage').eq('current_progress_percentage', 100);
  console.log('Total 100% Aggregates:', aggregates?.length || 0);

  for (const agg of (aggregates || [])) {
    const { data: cert } = await supabase.from('certificates').select('id').eq('user_id', agg.user_id).eq('course_id', agg.course_id).maybeSingle();
    const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', agg.user_id).single();
    
    console.log(`User: ${profile?.full_name} (${agg.user_id}), Course: ${agg.course_id}, Certificate: ${cert ? 'YES' : 'MISSING'}`);
  }
}

checkData();
