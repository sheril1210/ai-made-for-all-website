
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!; // use service role for check
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkCounts() {
  const tables = [
    'profiles',
    'real_time_aggregates',
    'enrollments',
    'certificates',
    'student_assessment_attempts',
    'dreyfus_progression'
  ];

  for (const table of tables) {
    const { count, error } = await supabase.from(table).select('*', { count: 'exact', head: true });
    if (error) {
      console.error(`Error counting ${table}:`, error);
    } else {
      console.log(`${table}: ${count}`);
    }
  }

  // Check MAU in real_time_aggregates
  const thirtyDaysAgoStr = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabase
    .from('real_time_aggregates')
    .select('user_id')
    .gte('last_activity_at', thirtyDaysAgoStr);
  
  if (error) {
    console.error('Error fetching RTA:', error);
  } else {
    const uniqueUsers = new Set(data?.map(d => d.user_id)).size;
    console.log(`Unique MAU (last 30d): ${uniqueUsers}`);
    console.log(`Total RTA rows in last 30d: ${data?.length}`);
  }

  // Check snapshot
  const { data: snapshot } = await supabase
    .from('platform_analytics_snapshot_data')
    .select('*')
    .limit(1)
    .maybeSingle();
  console.log('Snapshot data:', snapshot);
}

checkCounts();
