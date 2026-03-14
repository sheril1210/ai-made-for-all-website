
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function testListAPI() {
  const adminUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const adminKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!adminUrl || !adminKey) {
    console.error('Missing Supabase env vars');
    return;
  }

  const supabase = createClient(adminUrl, adminKey);

  // 1. Find a parent
  const { data: parentProfiles } = await supabase
    .from('profiles')
    .select('id, full_name')
    .eq('full_name', 'ragul') // Using the name from the screenshot
    .maybeSingle();

  if (!parentProfiles) {
    console.log('Parent "ragul" not found');
    return;
  }

  console.log('Found parent:', parentProfiles.full_name);

  // 2. Fetch linked children for this parent using the logic from the API
  const { data: links } = await supabase
    .from('parent_child_links')
    .select('*')
    .eq('parent_id', parentProfiles.id);

  if (!links || links.length === 0) {
    console.log('No links found for this parent');
    return;
  }

  console.log(`Found ${links.length} link(s)`);

  const childIds = links.map(l => l.child_id);
  const { data: children } = await supabase
    .from('profiles')
    .select('id, full_name, email')
    .in('id', childIds);

  console.log('Children info:');
  links.forEach(link => {
    const child = children?.find(c => c.id === link.child_id);
    console.log(`- ${child?.full_name}: status=${link.status}, email=${child?.email}`);
  });
}

testListAPI();
