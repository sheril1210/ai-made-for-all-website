'use client';

// Prevent static generation - requires user authentication
export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Navbar } from '@/components/layout/Navbar';
import { ContinueLearningWidget } from '@/components/dashboard/ContinueLearningWidget';
import { OverallProgress } from '@/components/dashboard/OverallProgress';
import { MyCoursesList } from '@/components/dashboard/MyCoursesList';
import { SharedCoursesList } from '@/components/dashboard/SharedCoursesList';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { Trophy, Clock, ArrowRight, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DreyfusProgressionTracker } from '@/components/dreyfus/DreyfusProgressionTracker';
import { CertificateCelebrationModal } from '@/components/dashboard/CertificateCelebrationModal';
import { markCertificateCelebratedAction } from '@/lib/actions/certificates';

export default function StudentDashboard() {
    const [userId, setUserId] = useState<string | null>(null);
    const [celebrationCert, setCelebrationCert] = useState<any>(null);
    const supabase = createClient();
    const router = useRouter();

    useEffect(() => {
        supabase.auth.getUser().then(({ data }: { data: { user: { id: string } | null } }) => {
            const id = data.user?.id || null;
            setUserId(id);

            if (id) {
                // 1. Initial check for un-celebrated certificates
                supabase
                    .from('certificates')
                    .select('*')
                    .eq('user_id', id)
                    .is('celebration_shown_at', null)
                    .order('issued_date', { ascending: false })
                    .limit(1)
                    .then(({ data: certs }) => {
                        if (certs && certs.length > 0) {
                            setCelebrationCert(certs[0]);
                        }
                    });

                // 2. Real-time subscription for new certificates
                const channel = supabase
                    .channel(`certificates-celebration-${id}`)
                    .on(
                        'postgres_changes',
                        {
                            event: 'INSERT',
                            schema: 'public',
                            table: 'certificates',
                            filter: `user_id=eq.${id}`
                        },
                        (payload) => {
                            console.log('Real-time certificate earned!', payload);
                            setCelebrationCert(payload.new);
                        }
                    )
                    .subscribe();

                return () => {
                    supabase.removeChannel(channel);
                };
            }
        });
    }, [supabase]);

    const handleCloseCelebration = async () => {
        if (celebrationCert) {
            try {
                await markCertificateCelebratedAction(celebrationCert.id);
            } catch (error) {
                console.error('Failed to mark certificate as celebrated:', error);
            }
            setCelebrationCert(null);
        }
    };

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
                        <p className="text-slate-500 font-medium text-lg">Continue your journey and track your progress.</p>
                    </div>
                    <Button 
                        onClick={() => router.push('/my-learning/analytics')}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-12 px-6 rounded-xl shadow-lg shadow-indigo-200 flex items-center gap-2 group transition-all"
                    >
                        <TrendingUp className="w-5 h-5" />
                        View Analytics
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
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
                                    <Clock className="w-5 h-5 text-indigo-600" />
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
                                                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">2 hours ago</p>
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
                <div className="mb-12">
                    <MyCoursesList userId={userId} />
                </div>

                {/* Shared Courses Section */}
                <div className="mb-12">
                    <SharedCoursesList userId={userId} />
                </div>


            </main>
        </div>
    );
}
