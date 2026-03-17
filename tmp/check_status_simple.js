
const { createClient } = require('@supabase/supabase-js');

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';

const supabase = createClient(url, key);

async function checkStatus() {
  const { data: attempts } = await supabase
    .from('student_assessment_attempts')
    .select('id, status, user_id, assessment_id, submitted_at, passed')
    .limit(5);
  console.log('--- Attempts ---');
  attempts?.forEach(a => console.log(JSON.stringify(a)));

  const { count: submittedCount } = await supabase
    .from('student_assessment_attempts')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'submitted');
  console.log('Total submitted attempts:', submittedCount);

  const { data: notifications } = await supabase
    .from('notifications')
    .select('id, user_id, type, title, created_at')
    .order('created_at', { ascending: false })
    .limit(5);
  console.log('--- Notifications ---');
  notifications?.forEach(n => console.log(JSON.stringify(n)));

  const { data: shares } = await supabase
    .from('teacher_shared_courses')
    .select('id, class_id, course_id, shared_by')
    .limit(5);
  console.log('--- Shared Courses ---');
  shares?.forEach(s => console.log(JSON.stringify(s)));
}

checkStatus();
