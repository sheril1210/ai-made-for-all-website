
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

const envPath = path.resolve(__dirname, '../.env');
const envLocalPath = path.resolve(__dirname, '../.env.local');
dotenv.config({ path: envPath });
dotenv.config({ path: envLocalPath });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) process.exit(1);

const supabase = createClient(supabaseUrl, supabaseKey);

async function identifyUser() {
    const userId = '77a890a2-73a5-4efd-bd09-45bf159ba52f';
    console.log(`Identifying User: ${userId}`);

    // 1. Get Profile
    const { data: user, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

    if (error) {
        console.error('Error fetching profile:', error);
    } else {
        console.log(`User Found: ${user.full_name} (${user.email})`);
        console.log(`Role: ${user.role}`);
    }

    // 2. Check Certificates
    const { data: certs } = await supabase
        .from('certificates')
        .select('*')
        .eq('user_id', userId);

    console.log(`Certificates: ${certs?.length}`);
    certs?.forEach(c => console.log(`- ${c.course_title} (${c.certificate_number})`));

    // 3. Check Notifications
    const { data: notifs } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(5);

    console.log(`Recent Notifications:`);
    notifs?.forEach(n => console.log(`- ${n.title} (${n.notification_type})`));
}

identifyUser().catch(console.error);
