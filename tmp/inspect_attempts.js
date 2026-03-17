
const { createClient } = require('@supabase/supabase-js');

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';

const supabase = createClient(url, key);

async function inspectAssessmentSchema() {
  console.log('Inspecting student_assessment_attempts table...');
  const { data, error } = await supabase
    .from('student_assessment_attempts')
    .select('*')
    .limit(1);

  if (error) {
    console.error('Error fetching from attempts:', error);
  } else if (data && data.length > 0) {
    console.log('Columns in attempts:', Object.keys(data[0]));
    console.log('Sample data:', data[0]);
  } else {
    console.log('No data in attempts.');
  }
}

inspectAssessmentSchema();
