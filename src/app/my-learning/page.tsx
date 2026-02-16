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
    const { data: roleData } = await supabase
        .from('profile_roles')
        .select('roles(name)')
        .eq('user_id', session.user.id)
        .is('deleted_at', null);

    const roles = roleData?.map((r: any) => r.roles?.name) || [];
    const isProfessional = roles.includes('professional');

    if (isProfessional) {
        redirect('/my-learning/analytics');
    }

    // Default to dashboard for others (students/teachers/parents) as they have specific dashboards there
    redirect('/dashboard');
}
