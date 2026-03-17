
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

async function inspect() {
  const { data, error } = await supabase.rpc('exec_sql', { 
    query: "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'notifications'" 
  });
  
  if (error) {
    // If exec_sql is not available, try a direct query if possible or just select one row
    console.error('RPC Error (might not have exec_sql):', error);
    const { data: oneRow, error: rowError } = await supabase.from('notifications').select('*').limit(1);
    if (rowError) return console.error(rowError);
    console.log('Keys in one row:', Object.keys(oneRow[0]));
    return;
  }
  
  console.log('Columns:');
  console.log(data);
}
inspect();
