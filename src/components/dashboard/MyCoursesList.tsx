'use client';

import { createClient } from '@/lib/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowRight, BookOpen, Loader2, Award } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn, stripHtml } from '@/lib/utils';
import { useState } from 'react';
import { manualTriggerCertificateAction } from '@/lib/actions/certificates';
import { toast } from 'sonner';
import { checkCourseAssessmentsPassed } from '@/lib/db/assessments';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';


interface MyCoursesListProps {
    userId: string;
}

export function MyCoursesList({ userId }: MyCoursesListProps) {
    const router = useRouter();
    const supabase = createClient();
    const [isGenerating, setIsGenerating] = useState<string | null>(null);

    const handleGenerateCertificate = async (e: React.MouseEvent, courseId: string, courseTitle: string) => {
        e.stopPropagation();
        setIsGenerating(courseId);

        try {
            const result = await manualTriggerCertificateAction(courseId);
            if (result.success) {
                toast.success(`Success! Certificate for ${courseTitle} generated.`);
                // Redirect to certificates page so they can see it
                router.push('/my-learning/certificates');
            } else if (result.assessmentsPending) {
                toast.error(result.error || 'Please pass all assessments first.');
            } else {
                toast.error(result.error || 'Failed to generate certificate.');
            }
        } catch (error) {
            toast.error('An error occurred while generating your certificate.');
        } finally {
            setIsGenerating(null);
        }
    };

    const { data: courses, isLoading } = useQuery({
        queryKey: ['my-courses', userId],
        queryFn: async () => {
            // 1. Fetch enrollments with course details
            const { data: enrollments, error: enrollmentError } = await supabase
                .from('enrollments')
                .select(`
                    course_id,
                    progress_percentage,
                    status,
                    courses (
                        id,
                        title,
                        slug,
                        thumbnail_url,
                        description,
                        dreyfus_stage
                    )
                `)
                .eq('user_id', userId)
                .neq('status', 'dropped')
                .is('deleted_at', null)
                .order('last_accessed_at', { ascending: false });

            if (enrollmentError) throw enrollmentError;
            if (!enrollments || enrollments.length === 0) return [];

            // 2. Fetch certificates for these courses/user
            const courseIds = enrollments.map(e => e.course_id);
            const { data: certificates, error: certError } = await supabase
                .from('certificates')
                .select('id, course_id')
                .eq('user_id', userId)
                .in('course_id', courseIds)
                .is('deleted_at', null);

            if (certError) {
                console.error('Error fetching certificates for dashboard:', certError);
                // Return enrollments anyway, just without certificates
                return enrollments.map(e => ({ ...e, certificates: [] }));
            }

            // 3. Check assessments and map certificates to enrollments
            return Promise.all(enrollments.map(async (enrollment) => {
                const { passedAll } = await checkCourseAssessmentsPassed(enrollment.course_id, userId, supabase);
                return {
                    ...enrollment,
                    certificates: certificates?.filter(c => c.course_id === enrollment.course_id) || [],
                    assessments_passed: passedAll
                };
            }));
        },
        enabled: !!userId,
    });

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-64 rounded-xl bg-slate-100 animate-pulse" />
                ))}
            </div>
        );
    }

    if (!courses || courses.length === 0) {
        return null; // Or show empty state if we want explicitly
    }

    return (
        <section className="space-y-8" aria-labelledby="my-learning-path-heading">
            <div className="flex justify-between items-center px-2">
                <div>
                    <h2 id="my-learning-path-heading" className="text-2xl font-black text-slate-900 tracking-tight uppercase">My Learning Path</h2>
                    <p className="text-sm text-slate-600 font-medium mt-1">Courses you're currently mastering</p>
                </div>
                <div className="hidden sm:block h-px flex-1 mx-8 bg-slate-100 italic opacity-50" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {courses.map((enrollment: any) => (
                    <Card
                        key={enrollment.course_id}
                        className="group cursor-pointer hover:shadow-[0_20px_50px_rgba(79,70,229,0.1)] hover:-translate-y-2 transition-all duration-500 border-none shadow-xl shadow-slate-200/40 bg-white/80 backdrop-blur-sm overflow-hidden flex flex-col rounded-[2rem]"
                        onClick={() => router.push(`/courses/${enrollment.courses.slug}`)}
                        role="button"
                        tabIndex={0}
                        aria-label={`Open course: ${enrollment.courses?.title || 'Unknown Course'}`}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                router.push(`/courses/${enrollment.courses.slug}`);
                            }
                        }}
                    >
                        <div className="h-48 relative overflow-hidden">
                            {enrollment.courses?.thumbnail_url ? (
                                <ResponsiveImage
                                    src={enrollment.courses.thumbnail_url}
                                    alt={enrollment.courses.title || 'Course'}
                                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                />

                            ) : (
                                <div className="flex h-full items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-50 text-indigo-300">
                                    <BookOpen className="h-14 w-14" aria-hidden="true" />
                                </div>
                            )}




                            {/* Status Badges */}
                            <div className="absolute top-4 left-4">
                                <span className={cn(
                                    "px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg",
                                    enrollment.status === 'completed'
                                        ? "bg-emerald-500 text-white"
                                        : "bg-white/90 text-indigo-600 backdrop-blur-md"
                                )}>
                                    {enrollment.status === 'completed' ? 'Completed' : 'In Progress'}
                                </span>
                            </div>

                            {enrollment.courses?.dreyfus_stage && (
                                <div className="absolute top-4 right-4">
                                    <span className="px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg bg-indigo-600 text-white backdrop-blur-md">
                                        {enrollment.courses.dreyfus_stage}
                                    </span>
                                </div>
                            )}

                            {/* Progress Overlay */}
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent p-6 pt-16">
                                <div className="flex items-end justify-between text-white mb-2">
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">
                                        Progress
                                    </span>
                                    <span className="text-xs font-black">
                                        {enrollment.progress_percentage}%
                                    </span>
                                </div>
                                <div 
                                    className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden"
                                    role="progressbar"
                                    aria-valuenow={enrollment.progress_percentage}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-label={`${enrollment.courses?.title || 'Course'} progress`}
                                >
                                    <div
                                        className="h-full bg-indigo-400 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(129,140,248,0.5)]"
                                        style={{ width: `${enrollment.progress_percentage}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        <CardContent className="p-6 flex-1 flex flex-col bg-gradient-to-b from-white to-slate-50/50">
                            <h3 className="font-black text-slate-900 text-lg mb-2 line-clamp-1 leading-tight group-hover:text-indigo-600 transition-colors uppercase tracking-tight">
                                {enrollment.courses?.title || 'Unknown Course'}
                            </h3>
                            <p className="text-xs text-slate-600 font-bold mb-6 line-clamp-2 flex-1 italic leading-relaxed">
                                {enrollment.courses?.description ? stripHtml(enrollment.courses.description) : 'No description available'}
                            </p>

                            <div className="flex gap-3 mt-auto">
                                <Button
                                    variant={enrollment.status === 'completed' ? 'outline' : 'default'}
                                    className={cn(
                                        "flex-1 font-black text-[10px] tracking-widest uppercase py-6 rounded-2xl transition-all duration-300",
                                        enrollment.status === 'completed'
                                            ? "border-slate-200 text-slate-600 hover:bg-slate-100 hover:border-slate-300"
                                            : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-[0_10px_20px_rgba(79,70,229,0.2)] hover:shadow-[0_15px_30px_rgba(79,70,229,0.3)]"
                                    )}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        router.push(`/courses/${enrollment.courses.slug}`);
                                    }}
                                >
                                    {enrollment.status === 'completed' ? 'Review Content' : 'Continue Path'}
                                    {enrollment.status !== 'completed' && <ArrowRight className="ml-2 h-3 w-3" aria-hidden="true" />}
                                </Button>

                                {enrollment.status === 'completed' && (
                                    <>
                                        {enrollment.certificates && enrollment.certificates.length > 0 ? (
                                            <Button
                                                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-[10px] tracking-widest uppercase py-6 rounded-2xl shadow-[0_10px_20px_rgba(16,185,129,0.2)] hover:shadow-[0_15px_30px_rgba(16,185,129,0.3)] duration-300"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    router.push('/my-learning/certificates');
                                                }}
                                            >
                                                Certificate
                                            </Button>
                                        ) : enrollment.assessments_passed ? (
                                            <Button
                                                className="flex-1 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-black text-[10px] tracking-widest uppercase py-6 rounded-2xl shadow-[0_10px_20px_rgba(79,70,229,0.2)] hover:shadow-[0_15px_30px_rgba(79,70,229,0.3)] transition-all duration-300 transform hover:scale-[1.02]"
                                                disabled={isGenerating === enrollment.course_id}
                                                onClick={(e) => handleGenerateCertificate(e, enrollment.course_id, enrollment.courses.title)}
                                            >
                                                {isGenerating === enrollment.course_id ? (
                                                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                                ) : (
                                                    <>
                                                        <Award className="mr-2 h-5 w-5" strokeWidth={3} fill="currentColor" aria-hidden="true" />
                                                        Get Certificate
                                                    </>
                                                )}
                                            </Button>
                                        ) : (
                                            <Button
                                                disabled
                                                className="flex-1 bg-slate-100 text-slate-400 font-black text-[10px] tracking-widest uppercase py-6 rounded-2xl cursor-not-allowed"
                                                title="Please pass all assessments to earn your certificate"
                                            >
                                                <Award className="mr-2 h-5 w-5 opacity-80" strokeWidth={3} fill="currentColor" />
                                                Complete Assessment
                                            </Button>
                                        )}
                                    </>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </section>
    );
}
