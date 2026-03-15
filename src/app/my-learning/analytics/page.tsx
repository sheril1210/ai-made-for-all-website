import React from 'react';
import { redirect } from 'next/navigation';
import { createServerComponentClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { ProfessionalDashboard } from '@/components/analytics/ProfessionalDashboard';
import { StudentAnalyticsDashboard } from '@/components/analytics/StudentAnalyticsDashboard';

/**
 * Story 9.5: Professional Skill Tracking Dashboard
 *
 * Route: /my-learning/analytics
 * Roles: Professionals
 *
 * Features:
 * - Professional summary (courses, certificates, Dreyfus stage, learning hours)
 * - Skill progress tracking
 * - Certificate showcase with LinkedIn sharing
 * - Learning trajectory timeline
 * - Recommended next courses
 */

export const metadata = {
  title: 'Professional Development Dashboard | AI Made For All',
  description: 'Track your professional development, skill progress, and achievements',
};

export default async function AnalyticsDashboardPage() {
  const supabase = createServerComponentClient(cookies());

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Verify user roles
  const { data: roleData } = await supabase
    .from('profile_roles')
    .select('roles(name)')
    .eq('user_id', user.id)
    .is('deleted_at', null);

  const roles = roleData?.map((r: any) => r.roles?.name) || [];
  const isProfessional = roles.includes('professional');
  const isStudent = roles.includes('student');

  if (isProfessional) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="container mx-auto px-4 py-8">
          <ProfessionalDashboard />
        </div>
      </main>
    );
  }

  if (isStudent) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="container mx-auto px-4 py-8">
          <StudentAnalyticsDashboard userId={user.id} />
        </div>
      </main>
    );
  }

  console.error(`User ${user.id} does not have recognized dashboard role. Roles found:`, roles);
  redirect('/');
}
