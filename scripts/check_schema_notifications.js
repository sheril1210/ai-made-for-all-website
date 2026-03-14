
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function checkSchema() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  console.log('Checking notifications table schema...');
  const { data, error } = await supabase.rpc('exec_sql', { query: `
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'notifications'
  ` });
  
  if (error) {
    if (error.message.includes('exec_sql')) {
        // exec_sql doesn't work, try selecting a row
        const { data: row, error: rError } = await supabase.from('notifications').select('*').limit(1);
        if (rError) {
             console.error('Error fetching from notifications:', rError.message);
        } else if (row && row.length > 0) {
             console.log('Row from notifications:', Object.keys(row[0]));
        } else {
             console.log('Notifications table is empty or inaccessible.');
        }
    } else {
        console.error('Error checking schema:', error.message);
    }
  } else {
    console.log('Columns in notifications:', data);
  }
}

checkSchema();
