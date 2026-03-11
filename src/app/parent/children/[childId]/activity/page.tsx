'use client';

// Prevent static generation
export const dynamic = 'force-dynamic';

import { useEffect, useState, Suspense } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Navbar } from '@/components/layout/Navbar';
import { ParentChildAnalyticsDashboard } from '@/components/analytics/ParentChildAnalyticsDashboard';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function ActivityContent() {
    const [userId, setUserId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();
    const params = useParams();
    const router = useRouter();
    const childId = params.childId as string;

    useEffect(() => {
        async function getSession() {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) {
                    router.push('/login');
                    return;
                }

                // Verify parent role
                const { data: roleData } = await supabase
                    .from('profile_roles')
                    .select('roles(name)')
                    .eq('user_id', user.id)
                    .is('deleted_at', null);

                const roles = roleData?.map((r: any) => r.roles?.name) || [];
                if (!roles.includes('parent')) {
                    router.push('/');
                    return;
                }

                setUserId(user.id);
            } catch (error) {
                console.error('Auth error:', error);
            } finally {
                setLoading(false);
            }
        }

        getSession();
    }, [supabase, router]);

    if (loading || !userId) {
        return (
            <div className="min-h-screen bg-[#F8FAFF] flex items-center justify-center">
                <div className="animate-pulse flex flex-col items-center">
                    <div className="h-12 w-12 bg-blue-200 rounded-full mb-4"></div>
                    <div className="h-4 w-32 bg-slate-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8FAFF]">
            <Navbar />

            <main className="max-w-7xl mx-auto py-12 px-6">
                <div className="mb-8">
                    <Link
                        href={`/dashboard/parent/child/${childId}`}
                        className="inline-flex items-center text-sm font-bold text-slate-400 hover:text-blue-600 mb-4 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
                    </Link>
                </div>

                {/* Dashboard will automatically open QA tab because of the URL/path if managed via query param, 
                    but here we ensure it works by rendering it. 
                    Note: ParentChildAnalyticsDashboard handles tab=qa via searchParams. */}
                <ParentChildAnalyticsDashboard
                    parentId={userId}
                    initialChildId={childId}
                />
            </main>
        </div>
    );
}

export default function ChildActivityPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <ActivityContent />
        </Suspense>
    );
}
