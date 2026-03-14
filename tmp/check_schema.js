require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function check() {
  console.log('--- Checking notification_preferences ---');
  const { data: p, error: pe } = await supabase.from('notification_preferences').select('*').limit(1);
  if (pe) console.error('pErr:', pe);
  else console.log('pCols:', Object.keys(p[0] || {}));

  console.log('\n--- Checking qa_follows ---');
  const { data: f, error: fe } = await supabase.from('qa_follows').select('*').limit(1);
  if (fe) {
    if (fe.code === '42P01') console.log('qa_follows TABLE_NOT_FOUND');
    else console.error('fErr:', fe);
  } else {
    console.log('qa_follows TABLE_FOUND');
    console.log('fCols:', Object.keys(f[0] || {}));
  }
}

check().catch(console.error);
