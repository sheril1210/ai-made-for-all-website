
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing env vars');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkFiles() {
  const { data, error } = await supabase.from('module_files').select('*').limit(5);
  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Files:', JSON.stringify(data, null, 2));
  }
}

checkFiles();
