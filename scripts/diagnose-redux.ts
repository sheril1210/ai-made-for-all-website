
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function diagnose() {
  const views = [
    'platform_analytics_snapshot',
    'course_analytics_snapshot',
    'user_growth_trends',
    'dreyfus_distribution',
    'dreyfus_advancement_trends',
    'certificate_issuance_trends'
  ];

  for (const view of views) {
    try {
      const { data, error, count } = await supabase.from(view).select('*', { count: 'exact' });
      if (error) {
        console.log(`[!] ${view} ERROR: ${error.message}`);
      } else {
        console.log(`[+] ${view} OK: ${count} rows`);
        if (data && data.length > 0) {
          console.log(`    Sample: ${JSON.stringify(data[0]).substring(0, 100)}...`);
        }
      }
    } catch (e: any) {
      console.log(`[!] ${view} EXCEPTION: ${e.message}`);
    }
  }
}

diagnose();
