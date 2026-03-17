
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkViews() {
  const { data, error } = await supabase.rpc('execute_sql', {
    sql_query: "SELECT matviewname FROM pg_matviews WHERE schemaname = 'public';"
  });

  if (error) {
    console.error('Error listing materialized views:', error);
    // Fallback if execute_sql is not available
    console.log('Trying to query pg_matviews directly...');
    const { data: data2, error: error2 } = await supabase.from('pg_matviews').select('matviewname'); // Won't work if not exposed
    console.error('Direct query error:', error2?.message);
  } else {
    console.log('Materialized Views:', data);
  }
  
  const { data: regularViews, error: vError } = await supabase.rpc('execute_sql', {
    sql_query: "SELECT viewname FROM pg_views WHERE schemaname = 'public' AND viewname NOT LIKE 'pg_%' AND viewname NOT LIKE 'sql_%';"
  });
  
  if (vError) {
     console.error('Error listing regular views:', vError);
  } else {
     console.log('Regular Views:', regularViews);
  }
}

checkViews();
