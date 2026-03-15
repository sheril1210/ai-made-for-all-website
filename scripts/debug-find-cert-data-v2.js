
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

async function findTestingData() {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  
  const { data, error } = await supabase.from('real_time_aggregates').select(`
    user_id,
    course_id,
    current_progress_percentage
  `)
  .eq('current_progress_percentage', 100);

  if (error) {
    console.error(error);
    return;
  }

  const results = [];
  for (const row of data) {
    const { data: cert } = await supabase.from('certificates')
      .select('id')
      .eq('user_id', row.user_id)
      .eq('course_id', row.course_id)
      .maybeSingle();
    
    if (!cert) {
      const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', row.user_id).single();
      const { data: parentLink } = await supabase.from('parent_child_links').select('parent_id').eq('child_id', row.user_id).maybeSingle();

      results.push({
        name: profile?.full_name || 'Unknown',
        user_id: row.user_id,
        course_id: row.course_id,
        parent_id: parentLink?.parent_id || null
      });
    }
  }

  console.log('Result:', JSON.stringify(results, null, 2));
}

findTestingData();
