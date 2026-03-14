
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function tryExecSql() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  console.log('Testing exec_sql RPC...');
  const { data, error } = await supabase.rpc('exec_sql', { query: 'SELECT 1' });
  
  if (error) {
    console.error('exec_sql RPC failed:', error.message);
  } else {
    console.log('exec_sql RPC works! Data:', data);
  }
}

tryExecSql();
