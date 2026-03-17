import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  console.log("Checking materialized views with Service Role Key...");

  // 1. User Growth Trends
  const { data: growth, error: growthErr } = await supabase.from('user_growth_trends').select('*').limit(5);
  console.log("User Growth Trends:", growthErr ? growthErr.message : growth?.length);

  // 2. Dreyfus Distribution
  const { data: dist, error: distErr } = await supabase.from('dreyfus_distribution').select('*');
  console.log("Dreyfus Distribution:", distErr ? distErr.message : dist?.length);

  // 3. Courses
  const { data: courses, error: coursesErr } = await supabase.from('courses').select('id, title, slug').limit(2);
  console.log("Courses Schema:", coursesErr ? coursesErr.message : courses);

  // 4. Real-time aggregates
  const { data: rta, error: rtaErr } = await supabase.from('real_time_aggregates').select('*').limit(2);
  console.log("Real-time Aggregates:", rtaErr ? rtaErr.message : rta);

  // 5. Check if views have data
  const { data: snapshot, error: snapshotErr } = await supabase.from('platform_analytics_snapshot').select('*').limit(1);
  console.log("Platform Analytics Snapshot:", snapshotErr ? snapshotErr.message : snapshot);
  
  // 6. certificate_issuance_trends
  const { data: cert, error: certErr } = await supabase.from('certificate_issuance_trends').select('*').limit(5);
  console.log("Certificate Trends:", certErr ? certErr.message : cert?.length);
}

main().catch(console.error);
