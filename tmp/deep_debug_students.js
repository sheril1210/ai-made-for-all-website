const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing env vars');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function debugData() {
  console.log('--- Database Content Debug (JS) ---');

  try {
    // 1. Check Roles
    const { data: roles, error: rolesError } = await supabase.from('roles').select('*');
    if (rolesError) throw rolesError;
    console.log('Existing Roles:', roles);

    const studentRole = roles.find(r => r.name === 'student');
    if (!studentRole) {
      console.error('CRITICAL: student role not found!');
      return;
    }

    // 2. Check Profiles
    const { count, error: countError } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .is('deleted_at', null);
    if (countError) throw countError;
    console.log('Total active profiles count:', count);

    // 3. Check Student Profiles specifically
    const { data: students, error: studentError } = await supabase
      .from('profile_roles')
      .select(`
        user_id,
        profiles (
          id,
          full_name,
          email
        )
      `)
      .eq('role_id', studentRole.id)
      .is('deleted_at', null)
      .limit(10);

    if (studentError) {
      console.error('Error fetching students via profile_roles:', studentError);
    } else {
      console.log(`Found ${students.length} students via profile_roles:`);
      students.forEach(s => {
        if (s.profiles) {
          console.log(`- ${s.profiles.full_name} (${s.profiles.email}) [ID: ${s.user_id}]`);
        } else {
          console.log(`- Role assigned to missing/deleted profile: [ID: ${s.user_id}]`);
        }
      });
    }

    // 4. Test the join query from teacher.ts
    console.log('\nTesting the specific join query from searchAvailableStudents:');
    const { data: joinResults, error: joinError } = await supabase
      .from('profiles')
      .select(`
        id,
        full_name,
        email,
        profile_roles!inner(role_id)
      `)
      .eq('profile_roles.role_id', studentRole.id)
      .is('deleted_at', null)
      .limit(5);

    if (joinError) {
      console.error('Join query error:', joinError);
    } else {
      console.log(`Join query success, found ${joinResults.length} profiles.`);
    }

  } catch (err) {
    console.error('Unexpected error during debug:', err);
  }
}

debugData();
