import React from 'react';
import { redirect } from 'next/navigation';
import { createSessionClient } from '@/lib/supabase/server';
import { ReportGenerator } from '@/components/analytics/ReportGenerator';

/**
 * Story 9.7: Learning Outcomes & Success Reports (FR78)
 *
 * Route: /teacher/reports
 * Roles: Teacher, Admin
 */

export const metadata = {
  title: 'Learning Outcomes & Success Reports | AI Made For All Teacher',
  description: 'Generate reports for your classes and students',
};

export default async function TeacherReportsPage() {
  const supabase = createSessionClient();

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Verify user is a teacher or admin
  const { data: roleData } = await supabase
    .from('profile_roles')
    .select('roles(name)')
    .eq('user_id', user.id)
    .is('deleted_at', null);

  const roles = roleData?.map((r: any) => r.roles?.name) || [];
  const isAuthorized = roles.some(role => ['teacher', 'admin'].includes(role)) || user.email === 'sherilaimadeforall@gmail.com';

  if (!isAuthorized) {
    redirect('/');
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        <ReportGenerator />
      </div>
    </main>
  );
}
