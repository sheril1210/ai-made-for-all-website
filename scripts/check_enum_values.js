
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function checkEnum() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  console.log('Checking notification_type_enum values...');
  const { data, error } = await supabase.rpc('exec_sql', { query: `
    SELECT enumlabel 
    FROM pg_enum 
    JOIN pg_type ON pg_enum.enumtypid = pg_type.oid 
    WHERE typname = 'notification_type_enum'
  ` });
  
  if (error) {
    console.error('Error checking enum:', error.message);
  } else {
    console.log('Enum values:', data.map(d => d.enumlabel));
  }
}

checkEnum();
