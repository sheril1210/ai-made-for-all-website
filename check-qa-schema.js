require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkSchema() {
  console.log('--- qa_questions ---');
  const { data: q, error: qe } = await supabase.from('qa_questions').select('*').limit(1);
  if (qe) console.error('qErr:', qe);
  else console.log('qCols:', Object.keys(q[0] || {}));

  console.log('\n--- qa_replies ---');
  const { data: r, error: re } = await supabase.from('qa_replies').select('*').limit(1);
  if (re) console.error('rErr:', re);
  else console.log('rCols:', Object.keys(r[0] || {}));
  
  console.log('\n--- Checking Joins ---');
  const { data: joinTest, error: joinErr } = await supabase
    .from('qa_questions')
    .select('id, course:courses(title)')
    .limit(1);
  if (joinErr) console.error('joinErr (q->courses):', joinErr);
  else console.log('joinOk (q->courses)');

  const { data: joinTest2, error: joinErr2 } = await supabase
    .from('qa_replies')
    .select('id, question:qa_questions(id, course:courses(title))')
    .limit(1);
  if (joinErr2) console.error('joinErr (r->q->courses):', joinErr2);
  else console.log('joinOk (r->q->courses)');
}

checkSchema().catch(console.error);
