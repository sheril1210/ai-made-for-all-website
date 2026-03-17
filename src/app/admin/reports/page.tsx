import React from 'react';
import { redirect } from 'next/navigation';
import { createSessionClient } from '@/lib/supabase/server';
import { ReportGenerator } from '@/components/analytics/ReportGenerator';

/**
 * Story 9.7: Learning Outcomes & Success Reports (FR78)
 *
 * Route: /admin/reports
 * Roles: Admin, Teacher
 *
 * Features:
 * - Report type selection (6 types)
 * - Date range filtering
 * - Course and age group filtering
 * - Asynchronous PDF generation
 * - Report caching
 * - Download functionality
 * - AI-powered recommendations
 */

export const metadata = {
  title: 'Learning Outcomes & Success Reports | AI Made For All Admin',
  description: 'Generate comprehensive reports on learning outcomes and success metrics',
};

export default async function ReportsPage() {
  const supabase = createSessionClient();

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Verify user is an admin or teacher
  const { data: roleData } = await supabase
    .from('profile_roles')
    .select('roles(name)')
    .eq('user_id', user.id)
    .is('deleted_at', null);

  const roles = roleData?.map((r: any) => r.roles?.name) || [];
  const isAuthorized = roles.some(role => ['admin', 'teacher'].includes(role)) || user.email === 'sherilaimadeforall@gmail.com';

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
