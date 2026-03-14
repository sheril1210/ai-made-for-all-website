
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: '.env.local' });

async function checkDeepak() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase env vars');
    return;
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  // 1. Find the user "Deepak"
  const { data: profiles, error: profileError } = await supabase
    .from('profiles')
    .select('id, full_name, email')
    .ilike('full_name', '%deepak%');

  if (profileError) {
    console.error('Error fetching profiles:', profileError);
    return;
  }

  console.log('Found profiles:', JSON.stringify(profiles, null, 2));

  if (!profiles || profiles.length === 0) {
    console.log('No Deepak found');
    return;
  }

  const deepakId = profiles[0].id;

  // 2. Check parent_child_links for this user
  const { data: links, error: linkError } = await supabase
    .from('parent_child_links')
    .select('*')
    .eq('child_id', deepakId);

  if (linkError) {
    console.error('Error fetching links:', linkError);
    return;
  }

  console.log('Found links:', JSON.stringify(links, null, 2));

  // 3. Check students table
  const { data: students, error: studentError } = await supabase
    .from('students')
    .select('*')
    .eq('id', deepakId);

  if (studentError) {
    console.error('Error fetching students:', studentError);
    return;
  }

  console.log('Found students:', JSON.stringify(students, null, 2));
}

checkDeepak();
