
const { createClient } = require('@supabase/supabase-js');

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';

const supabase = createClient(url, key);

async function inspectSchema() {
  console.log('Inspecting notifications table...');
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .limit(1);

  if (error) {
    console.error('Error fetching from notifications:', error);
  } else if (data && data.length > 0) {
    console.log('Columns in notifications:', Object.keys(data[0]));
  } else {
    console.log('No data in notifications to inspect columns. Checking via RPC if possible or another table...');
  }
  
  // Also check if there's a body column instead of message
  const { data: cols } = await supabase.rpc('get_table_columns', { table_name: 'notifications' });
  if (cols) console.log('Columns via RPC:', cols);
}

inspectSchema();
