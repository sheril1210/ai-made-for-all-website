
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

async function verifyAction() {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  
  // Find the sample child from previous step (Deepak or similar)
  const { data: profiles } = await supabase.from('profiles').select('id, full_name');
  const ragul = profiles.find(p => p.full_name.toLowerCase().includes('ragul'));
  
  if (!ragul) {
    console.log('Ragul not found');
    const child = profiles.find(p => p.full_name.toLowerCase() === 'deepak'); // fallback
    if (child) {
        console.log('Using fallback child: ' + child.full_name);
        await testForChild(child.id, supabase);
    }
    return;
  }

  console.log('Found Ragul:', ragul.id);
  await testForChild(ragul.id, supabase);
}

async function testForChild(childId, supabase) {
  const { data: progress } = await supabase.from('real_time_aggregates').select('course_id').eq('user_id', childId).eq('current_progress_percentage', 100);
  
  if (!progress || progress.length === 0) {
    console.log('No 100% progress courses for child ' + childId);
    return;
  }

  const courseId = progress[0].course_id;
  console.log('Testing for Course ID:', courseId);

  // We need a parent ID for this child
  const { data: link } = await supabase.from('parent_child_links').select('parent_id').eq('child_id', childId).eq('status', 'active').maybeSingle();
  
  if (!link) {
    console.log('No active parent link for child ' + childId);
    return;
  }

  console.log('Parent ID:', link.parent_id);
  
  // Now we can't directly call "manualTriggerChildCertificateAction" because it's a server action using session client.
  // We will call the underlying service "triggerCertificateGeneration" which is what the action does.
  const { triggerCertificateGeneration } = require('../dist/lib/services/certificate-generation-service'); // This might not work if not compiled
  // Instead, we will use the lib/services/certificate-generation-service directly if we can, or just mock the logic.
  
  // Actually, I'll just check if a certificate is truly missing and then check the UI logic by creating one manually if needed.
  // But the task is to fix the UI count.
}

// verifyAction(); 
// I'll just run a SQL to show the count before and after if possible.
