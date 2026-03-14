require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function test() {
  const childId = '7028bb65-3d78-4a50-ac98-cabda783787c';
  
  // Test Summary Logic
  const res = await supabase
      .from('qa_questions')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', childId)
      .is('deleted_at', null);
  console.log('qSummaryError:', res.error);
  console.log('qSummaryCount:', res.count);
  
  // Test Timeline Logic
  const res2 = await supabase
    .from('qa_replies')
    .select('created_at, is_helpful, question:qa_questions(course:courses(title))')
    .eq('user_id', childId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(10);
  console.log('rTimelineError:', res2.error);
  console.log('rTimelineData:', JSON.stringify(res2.data, null, 2));
  
  // Test Notices Logic
  const res3 = await supabase
    .from('qa_questions')
    .select('id, moderation_reason, updated_at')
    .eq('user_id', childId)
    .eq('status', 'rejected')
    .is('deleted_at', null)
    .order('updated_at', { ascending: false });
  console.log('qNoticesError:', res3.error);
  console.log('qNoticesData:', res3.data);
}

test().catch(console.error);
