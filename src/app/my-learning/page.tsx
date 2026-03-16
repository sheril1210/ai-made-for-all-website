import { Navbar } from '@/components/layout/Navbar';
import { MyCoursesList } from '@/components/dashboard/MyCoursesList';
import { createServerComponentClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export default async function MyLearningPage() {
    const supabase = createServerComponentClient(cookies());
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
        redirect('/login');
    }

    // Check roles
    const { data: roleData } = await supabase
        .from('profile_roles')
        .select('roles(name)')
        .eq('user_id', session.user.id)
        .is('deleted_at', null);

    const roles = roleData?.map((r: any) => r.roles?.name) || [];
    // const isProfessional = roles.includes('professional');
    // const isStudent = roles.includes('student');

    // if (isProfessional) {
    //     redirect('/my-learning/analytics');
    // }

    // If student or no specific role, show the learning page instead of redirecting to dashboard
    return (
        <div className="min-h-screen bg-[#F8FAFF]">
            <Navbar />
            <main className="max-w-7xl mx-auto py-12 px-6">
                <div className="mb-12">
                    <div className="mb-8">
                        <h1 className="text-4xl font-black text-slate-900 mb-2 tracking-tight uppercase">My Learning</h1>
                        <p className="text-slate-500 font-medium text-lg italic">Your personal paths to mastery.</p>
                    </div>
                    <MyCoursesList userId={session.user.id} />
                </div>
            </main>
        </div>
    );
}
