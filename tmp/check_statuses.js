
const { createClient } = require('@supabase/supabase-js');

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';

const supabase = createClient(url, key);

async function checkStatuses() {
  const { data, error } = await supabase
    .from('student_assessment_attempts')
    .select('status');

  if (error) {
    console.error(error);
  } else {
    const counts = data.reduce((acc, curr) => {
      acc[curr.status] = (acc[curr.status] || 0) + 1;
      return acc;
    }, {});
    console.log('Attempt status counts:', counts);
  }

  // Also check if there are any short_answer or file_upload questions
  const { count: manualQuestions } = await supabase
    .from('questions')
    .select('*', { count: 'exact', head: true })
    .in('question_type', ['short_answer', 'file_upload']);
  console.log('Number of manual grading questions in DB:', manualQuestions);
}

checkStatuses();
