import React from 'react';
import { redirect } from 'next/navigation';
import { createServerComponentClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { AdminDashboard } from '@/components/analytics/AdminDashboard';

/**
 * Story 9.6: Admin Platform-Wide Analytics Dashboard
 *
 * Route: /admin/analytics
 * Roles: Admin only
 *
 * Features:
 * - Key metrics overview (users, MAU, courses, enrollments, certificates)
 * - User growth trends (90-day chart)
 * - Engagement metrics (DAU, WAU, session duration, peak times)
 * - Top courses performance (enrollments, completion, scores)
 * - Dreyfus progression platform-wide
 * - Assessment performance metrics
 * - System health indicators
 * - Export functionality
 * - Date range filtering
 */

export const metadata = {
  title: 'Platform Analytics Dashboard | AI Made For All Admin',
  description: 'Monitor platform-wide analytics, KPIs, and system health',
};

export default async function AdminAnalyticsDashboardPage() {
  const supabase = createServerComponentClient(cookies());

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Verify user is an admin
  const { data: roleData } = await supabase
    .from('profile_roles')
    .select('roles(name)')
    .eq('user_id', user.id)
    .is('deleted_at', null);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const roles = roleData?.map((r: any) => r.roles?.name) || [];
  const isAdmin = roles.includes('admin') || user.email === 'sherilaimadeforall@gmail.com';

  if (!isAdmin) {
    redirect('/');
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        <AdminDashboard />
      </div>
    </main>
  );
}
