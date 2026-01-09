
import { createAdminClient } from '@/lib/supabase/server';

export async function checkColumn() {
    const supabase = createAdminClient();
    const { data: _data, error } = await supabase
        .from('module_progress')
        .select('supplementary_viewed')
        .limit(1);

    if (error) {
        console.error('Check failed (Column likely missing):', error.message);
    } else {
        console.log('Column exists!');
    }
}
