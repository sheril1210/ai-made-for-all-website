import React from 'react';
import { redirect } from 'next/navigation';
import { createServerComponentClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { ProfessionalDashboard } from '@/components/analytics/ProfessionalDashboard';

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

export default async function ProfessionalDashboardPage() {
  const supabase = createServerComponentClient(cookies());

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Verify user is a professional
  const { data: roleData } = await supabase
    .from('profile_roles')
    .select('roles(name)')
    .eq('user_id', user.id)
    .is('deleted_at', null);

  const roles = roleData?.map((r: any) => r.roles?.name) || [];
  const isProfessional = roles.includes('professional');

  if (!isProfessional) {
    console.error(`User ${user.id} does not have professional role. Roles found:`, roles);
    redirect('/');
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        <ProfessionalDashboard />
      </div>
    </main>
  );
}
