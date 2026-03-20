'use client';

// Prevent static generation - requires user authentication
export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Clock, ArrowRight, TrendingUp } from 'lucide-react';
import dynamicImport from 'next/dynamic';
import { useCertificateCelebration } from '@/hooks/certificates/useCertificateCelebration';

// Lazy load heavy widgets to improve TTI and bundle size
const ContinueLearningWidget = dynamicImport(() => import('@/components/dashboard/ContinueLearningWidget').then(mod => mod.ContinueLearningWidget), {
    loading: () => <div className="h-[200px] w-full bg-indigo-50/50 animate-pulse rounded-3xl border-2 border-dashed border-indigo-100" />,
    ssr: false
});

const OverallProgress = dynamicImport(() => import('@/components/dashboard/OverallProgress').then(mod => mod.OverallProgress), {
    loading: () => <div className="h-[200px] w-full bg-indigo-50/50 animate-pulse rounded-3xl border-2 border-dashed border-indigo-100" />,
    ssr: false
});

const MyCoursesList = dynamicImport(() => import('@/components/dashboard/MyCoursesList').then(mod => mod.MyCoursesList), {
    loading: () => <div className="grid grid-cols-1 md:grid-cols-2 gap-6"><div className="h-[300px] bg-slate-50 animate-pulse rounded-2xl" /><div className="h-[300px] bg-slate-50 animate-pulse rounded-2xl" /></div>,
    ssr: false
});

const SharedCoursesList = dynamicImport(() => import('@/components/dashboard/SharedCoursesList').then(mod => mod.SharedCoursesList), {
    ssr: false
});

const DreyfusProgressionTracker = dynamicImport(() => import('@/components/dreyfus/DreyfusProgressionTracker').then(mod => mod.DreyfusProgressionTracker), {
    loading: () => <div className="h-[120px] w-full bg-slate-50 animate-pulse rounded-3xl" />,
    ssr: false
});

const CertificateCelebrationModal = dynamicImport(() => import('@/components/dashboard/CertificateCelebrationModal').then(mod => mod.CertificateCelebrationModal), {
    ssr: false
});




export default function StudentDashboard() {
    const [userId, setUserId] = useState<string | null>(null);
    const { celebrationCert, handleCloseCelebration } = useCertificateCelebration(userId);
    const supabase = createClient();
    const router = useRouter();

    useEffect(() => {
        supabase.auth.getUser().then(({ data }: { data: { user: { id: string } | null } }) => {
            const id = data.user?.id || null;
            setUserId(id);
        });
    }, [supabase]);

    if (!userId) {
        return (
            <div className="min-h-screen bg-[#F8FAFF] flex items-center justify-center">
                <div className="animate-pulse flex flex-col items-center">
                    <div className="h-12 w-12 bg-indigo-200 rounded-full mb-4"></div>
                    <div className="h-4 w-32 bg-slate-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8FAFF]">
            {/* Accessibility: Skip to Content */}
            <Navbar />

            {/* Celebration Modal */}
            {celebrationCert && (
                <CertificateCelebrationModal
                    certificateId={celebrationCert.id}
                    courseTitle={celebrationCert.course_title}
                    studentName={celebrationCert.full_name}
                    dreyfusStage={celebrationCert.dreyfus_stage}
                    completionDate={celebrationCert.completion_date}
                    certificateNumber={celebrationCert.certificate_number}
                    onClose={handleCloseCelebration}
                    onContinueLearning={async () => {
                        await handleCloseCelebration();
                        router.push('/courses');
                    }}
                    onViewCertificate={async (certId: string) => {
                        await handleCloseCelebration();
                        router.push(`/my-learning/certificates/${certId}`);
                    }}
                />
            )}

            <main className="max-w-7xl mx-auto py-12 px-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 mb-2">My Learning Dashboard</h1>
                        <p className="text-slate-600 font-medium text-lg">Continue your journey and track your progress.</p>
                    </div>
                    <Button 
                        onClick={() => router.push('/my-learning/analytics')}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-12 px-6 rounded-xl shadow-lg shadow-indigo-200 flex items-center gap-2 group transition-all"
                        aria-label="View learning analytics and progress"
                    >
                        <TrendingUp className="w-5 h-5" aria-hidden="true" />
                        View Analytics
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                    {/* Main Hero Widget - Spans 2 columns on large screens */}
                    <div className="lg:col-span-2 space-y-8">
                        <DreyfusProgressionTracker />
                        <ContinueLearningWidget userId={userId} className="h-full" />
                    </div>

                    {/* Sidebar Stats & Activity */}
                    <div className="space-y-6">
                        {/* Overall Progress & Stats */}
                        <OverallProgress userId={userId} />

                        {/* Activity Card */}
                        <Card className="border-none shadow-xl shadow-slate-200/50 bg-white">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-indigo-600" aria-hidden="true" />
                                    <span className="text-lg font-black text-slate-900">Recent Activity</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {[1, 2].map((i) => (
                                        <div key={i} className="flex gap-4 p-2">
                                            <div className="w-2 h-2 bg-indigo-600 rounded-full mt-2" />
                                            <div>
                                                <p className="text-sm font-bold text-slate-900">Completed "Prompt Basics"</p>
                                                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">2 hours ago</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                            <div className="p-4 border-t border-slate-100 bg-slate-50/50 rounded-b-xl">
                                <Button
                                    variant="ghost"
                                    className="w-full text-indigo-600 font-bold hover:text-indigo-700 hover:bg-indigo-50"
                                    onClick={() => router.push('/dashboard/student/history')}
                                >
                                    View Full History
                                </Button>
                            </div>
                        </Card>
                    </div>
                </div>



                {/* My Courses Section */}
                <section className="mb-12" aria-labelledby="my-courses-heading">
                    <h2 id="my-courses-heading" className="text-2xl font-black text-slate-900 mb-6">My Enrolled Courses</h2>
                    <MyCoursesList userId={userId} />
                </section>

                {/* Shared Courses Section */}
                <section className="mb-12" aria-labelledby="shared-courses-heading">
                    <h2 id="shared-courses-heading" className="text-2xl font-black text-slate-900 mb-6">Shared with Me</h2>
                    <SharedCoursesList userId={userId} />
                </section>
            </main>
            <Footer />
        </div>
    );
}
