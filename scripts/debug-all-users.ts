
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

const envPath = path.resolve(__dirname, '../.env');
const envLocalPath = path.resolve(__dirname, '../.env.local');
dotenv.config({ path: envPath });
dotenv.config({ path: envLocalPath });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) process.exit(1);

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkAllUsers() {
    console.log('--- Listing All Users ---');
    const { data: users, error } = await supabase.from('profiles').select('id, full_name, email, role');
    if (error) {
        console.error('Error fetching users:', error);
        return;
    }

    users?.forEach(u => {
        console.log(`User: ${u.full_name} (${u.email}) - ID: ${u.id} - Role: ${u.role}`);
    });

    console.log('\n--- Listing Sample Enrollments ---');
    const { data: enrollments } = await supabase.from('enrollments').select('user_id, course_id').limit(5);
    enrollments?.forEach(e => {
        console.log(`Enrollment: User ${e.user_id} -> Course ${e.course_id}`);
    });
}

checkAllUsers().catch(console.error);
