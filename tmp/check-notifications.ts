
import { createAdminClient } from '../src/lib/supabase/server';


async function checkRecentNotifications() {
    const supabase = createAdminClient();
    
    const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('type', 'certificate_earned')
        .order('created_at', { ascending: false })
        .limit(5);

    if (error) {
        console.error('Error fetching notifications:', error);
        return;
    }

    console.log('Recent Certificate Notifications:');
    console.log(JSON.stringify(data, null, 2));
}

checkRecentNotifications();
