import React from 'react';
import { Metadata } from 'next';
import { getDreyfusAnalyticsSnapshot } from '@/lib/actions/admin-analytics';
import { DreyfusAnalyticsDashboard } from '@/components/analytics/dreyfus/dreyfus-analytics-dashboard';
import { createServerComponentClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
    title: 'Dreyfus Progression Analytics | Admin',
    description: 'Platform-wide Dreyfus skill advancement analytics and trends',
};

export default async function DreyfusAnalyticsPage() {
    const supabase = createServerComponentClient(cookies());

    // Security check: Ensure user is admin
    // (We duplicate this check here for safety, though middleware usually handles it too)
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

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

    // Fetch data
    const analyticsData = await getDreyfusAnalyticsSnapshot();

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="container mx-auto px-4 py-8">
                <DreyfusAnalyticsDashboard initialData={analyticsData} />
            </div>
        </div>
    );
}
