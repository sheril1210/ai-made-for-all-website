
const { createClient } = require('@supabase/supabase-js');

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';

const supabase = createClient(url, key);

async function checkStatus() {
  console.log('--- Checking student_assessment_attempts ---');
  const { data: attempts, error: attemptsError } = await supabase
    .from('student_assessment_attempts')
    .select('id, status, user_id, assessment_id, submitted_at, passed')
    .limit(10);
  
  if (attemptsError) console.error('Error fetching attempts:', attemptsError);
  else console.table(attempts);

  const { count: submittedCount } = await supabase
    .from('student_assessment_attempts')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'submitted');
  console.log('Total "submitted" attempts:', submittedCount);

  console.log('\n--- Checking notifications ---');
  const { data: notifications, error: notificationsError } = await supabase
    .from('notifications')
    .select('id, user_id, type, title, read, created_at')
    .order('created_at', { ascending: false })
    .limit(10);
  
  if (notificationsError) console.error('Error fetching notifications:', notificationsError);
  else console.table(notifications);

  console.log('\n--- Checking teacher_shared_courses ---');
  const { data: shares, error: sharesError } = await supabase
    .from('teacher_shared_courses')
    .select('id, class_id, course_id, shared_by')
    .limit(10);
  
  if (sharesError) console.error('Error fetching shares:', sharesError);
  else console.table(shares);

  console.log('\n--- Checking assessments visibility ---');
  const { data: assessments, error: assessmentsError } = await supabase
    .from('assessments')
    .select('id, module_id, title')
    .limit(5);
  if (assessmentsError) console.error('Error fetching assessments:', assessmentsError);
  else console.table(assessments);
}

checkStatus();
