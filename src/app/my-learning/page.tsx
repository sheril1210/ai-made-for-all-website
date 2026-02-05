import { redirect } from 'next/navigation';
import { createServerComponentClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

export default async function MyLearningPage() {
    const supabase = createServerComponentClient(cookies());
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
        redirect('/login');
    }

    // Check if professional
    const { data: userRole } = await supabase
        .from('user_roles')
        .select('role_id')
        .eq('user_id', session.user.id)
        .eq('role_id', (await supabase.from('roles').select('id').eq('name', 'professional').single()).data?.id)
        .single();

    if (userRole) {
        redirect('/my-learning/analytics');
    }

    // Default to dashboard for others (students/teachers/parents) as they have specific dashboards there
    redirect('/dashboard');
}
