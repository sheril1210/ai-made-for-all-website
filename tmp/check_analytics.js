const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkAnalytics() {
  console.log('--- Real-Time Aggregates (Top 5 Recent) ---');
  const { data: rta, error: rtaError } = await supabase
    .from('real_time_aggregates')
    .select('*, courses(title)')
    .order('updated_at', { ascending: false })
    .limit(5);
    
  if (rtaError) console.error('RTA Error:', rtaError);
  else console.log(JSON.stringify(rta, null, 2));

  if (rta && rta.length > 0) {
    const userId = rta[0].user_id;
    console.log(`\n--- Learning Sessions for User: ${userId} ---`);
    const { data: sessions, error: sError } = await supabase
      .from('learning_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('session_start', { ascending: false })
      .limit(10);
      
    if (sError) console.error('Session Error:', sError);
    else console.log(JSON.stringify(sessions, null, 2));
    
    console.log(`\n--- Module Progress for User: ${userId} ---`);
    const { data: progress, error: pError } = await supabase
      .from('module_progress')
      .select('*, modules(title)')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
      .limit(10);
      
    if (pError) console.error('Progress Error:', pError);
    else console.log(JSON.stringify(progress, null, 2));
  }
}

checkAnalytics();
