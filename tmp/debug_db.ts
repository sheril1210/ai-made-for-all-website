
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchema() {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .limit(1);

  if (error) {
    console.error('Error fetching notifications:', error);
  } else {
    console.log('Notifications sample (to check columns):', data[0] || 'No rows found');
  }

  const { data: columns, error: colError } = await supabase.rpc('get_table_columns', { table_name: 'notifications' });
  if (colError) {
      // If RPC doesn't exist, try alternative
      const { data: info, error: infoError } = await supabase.from('notifications').select().limit(0);
      console.log('Columns from select().limit(0):', Object.keys(info?.[0] || {}));
  } else {
      console.log('Columns from RPC:', columns);
  }
}

checkSchema();
