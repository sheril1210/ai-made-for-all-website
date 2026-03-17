
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing environment variables. Make sure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function diagnose() {
  console.log('=== Analytics Diagnostics ===');

  const views = [
    'platform_analytics_snapshot',
    'course_analytics_snapshot',
    'user_growth_trends',
    'dreyfus_distribution',
    'dreyfus_advancement_trends',
    'certificate_issuance_trends'
  ];

  for (const view of views) {
    const { data, count, error } = await supabase.from(view).select('*', { count: 'exact' });
    if (error) {
      console.error(`Error querying ${view}:`, error.message);
    } else {
      console.log(`${view}: ${count} rows`);
      if (data && data.length > 0) {
        console.log(`Sample from ${view}:`, JSON.stringify(data[0], null, 2));
      }
    }
  }

  const tables = [
    'profiles',
    'profile_roles',
    'roles',
    'courses',
    'enrollments',
    'real_time_aggregates',
    'dreyfus_progression',
    'certificates',
    'student_assessment_attempts'
  ];

  console.log('\n=== Base Tables Diagnostics ===');
  for (const table of tables) {
    const { count, error } = await supabase.from(table).select('*', { count: 'exact', head: true });
    if (error) {
       console.error(`Error querying ${table}:`, error.message);
    } else {
      console.log(`${table}: ${count} rows`);
    }
  }
}

diagnose();
