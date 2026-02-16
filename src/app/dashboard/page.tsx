'use client';

// Prevent static generation - requires user authentication
export const dynamic = 'force-dynamic';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { Loader2 } from 'lucide-react';

/**
 * Dashboard Router
 * Redirects users to their role-specific dashboard
 */
export default function DashboardRouter() {
  const router = useRouter();

  useEffect(() => {
    async function redirectByRole() {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.push('/login');
        return;
      }

      // Get user role
      const { data: roles } = await supabase
        .from('profile_roles')
        .select('roles(name)')
        .eq('user_id', session.user.id)
        .is('deleted_at', null);

      console.log(`[DEBUG] DashboardRouter: User ${session.user.id}`);
      console.log(`[DEBUG] DashboardRouter: Raw roles data:`, roles);

      const rolesList = roles?.map((r: any) => r.roles?.name).filter(Boolean) || [];
      const isAdmin = rolesList.includes('admin') || session.user.email === 'sherilaimadeforall@gmail.com';
      const isProfessional = rolesList.includes('professional');
      const primaryRole = rolesList[0] || '';

      console.log(`[DEBUG] DashboardRouter: Roles list:`, rolesList);
      console.log(`[DEBUG] DashboardRouter: isAdmin: ${isAdmin}, isProfessional: ${isProfessional}, primaryRole: ${primaryRole}`);

      if (isAdmin) {
        router.push('/admin/courses');
      } else if (isProfessional) {
        router.push('/my-learning/analytics');
      } else if (primaryRole === 'student') {
        router.push('/dashboard/student');
      }
      else if (primaryRole === 'teacher') router.push('/teacher/dashboard');
      else if (primaryRole === 'parent') router.push('/dashboard/parent');
      else {
        console.warn(`[DEBUG] DashboardRouter: No matching role for redirect. Roles:`, rolesList);
        // Fallback for professional, no role, or unknown role
        router.push('/');
      }
    }

    redirectByRole();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFF]">
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
        <h1 className="text-xl font-bold text-slate-900">Loading your workspace...</h1>
      </div>
    </div>
  );
}
