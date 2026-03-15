
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

async function findTestingData() {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  
  const { data, error } = await supabase.from('real_time_aggregates').select(`
    user_id,
    course_id,
    current_progress_percentage,
    profiles:user_id(full_name, role)
  `)
  .eq('current_progress_percentage', 100);

  if (error) {
    console.error(error);
    return;
  }

  // Filter for those without certificates
  const results = [];
  for (const row of data) {
    const { data: cert } = await supabase.from('certificates')
      .select('id')
      .eq('user_id', row.user_id)
      .eq('course_id', row.course_id)
      .maybeSingle();
    
    if (!cert && row.profiles.role === 'student_child') {
      results.push({
        child_name: row.profiles.full_name,
        child_id: row.user_id,
        course_id: row.course_id
      });
    }
  }

  console.log('Result:', JSON.stringify(results, null, 2));
}

findTestingData();
