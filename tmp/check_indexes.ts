
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkIndexes() {
  const indexesToCheck = [
    { table: 'enrollments', columns: ['user_id'] },
    { table: 'student_assessment_attempts', columns: ['user_id'] },
    { table: 'module_progress', columns: ['user_id'] },
    { table: 'certificates', columns: ['user_id'] },
    { table: 'enrollments', columns: ['user_id', 'course_id', 'deleted_at'] },
  ];

  for (const idx of indexesToCheck) {
    const { data, error } = await supabase.rpc('inspect_table_indexes', { table_name: idx.table });
    if (error) {
       // Fallback if rpc doesn't exist
       console.log(`Checking index on ${idx.table}(${idx.columns.join(',')})...`);
       const { data: rawData, error: rawError } = await supabase.from('pg_indexes').select('*').eq('tablename', idx.table).filter('indexdef', 'ilike', `%${idx.columns.join('%')}%`);
       if (rawError) console.error(rawError);
       else console.log(rawData?.length ? `✅ Index exists on ${idx.table}` : `❌ Missing index on ${idx.table}(${idx.columns.join(',')})`);
    } else {
      console.log(`Indexes for ${idx.table}:`, data);
    }
  }
}

checkIndexes();
