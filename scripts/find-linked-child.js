
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

async function findLinkedChild() {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  
  const { data: links, error } = await supabase
    .from('parent_child_links')
    .select(`
      parent_id,
      child_id,
      profiles:child_id(full_name)
    `)
    .eq('status', 'active');

  if (error) {
    console.error(error);
    return;
  }

  for (const link of links) {
    const { data: progress } = await supabase
      .from('real_time_aggregates')
      .select('course_id, current_progress_percentage')
      .eq('user_id', link.child_id)
      .eq('current_progress_percentage', 100);

    if (progress && progress.length > 0) {
      for (const p of progress) {
         const { data: cert } = await supabase.from('certificates')
           .select('id')
           .eq('user_id', link.child_id)
           .eq('course_id', p.course_id)
           .maybeSingle();
         
         if (!cert) {
           console.log(JSON.stringify({
             parent_id: link.parent_id,
             child_id: link.child_id,
             child_name: link.profiles.full_name,
             course_id: p.course_id
           }));
           return;
         }
      }
    }
  }
}

findLinkedChild();
