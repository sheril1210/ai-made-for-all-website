'use client';

import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, User, PlusCircle, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';

import { useRouter } from 'next/navigation';
import { cn, stripHtml } from '@/lib/utils';
import { getSharedCoursesForStudent } from '@/lib/db/teacher';
import { createEnrollment, isUserEnrolledInCourse } from '@/lib/db/enrollments';
import { toast } from 'sonner';

interface SharedCoursesListProps {
    userId: string;
}

export function SharedCoursesList({ userId }: SharedCoursesListProps) {
    const router = useRouter();
    const queryClient = useQueryClient();

    const { data: sharedCourses, isLoading } = useQuery({
        queryKey: ['shared-courses', userId],
        queryFn: async () => {
            const { data, error } = await getSharedCoursesForStudent(userId);
            if (error) throw error;
            
            console.log('DEBUG: sharedCourses raw data:', data);

            // For each shared course, check if user is already enrolled
            const coursesWithEnrollmentStatus = await Promise.all((data || []).map(async (sc: any) => {
                const { enrolled } = await isUserEnrolledInCourse(userId, sc.course_id);
                return { ...sc, isEnrolled: enrolled };
            }));
            
            console.log('DEBUG: grouped courses processing:', coursesWithEnrollmentStatus);
            return coursesWithEnrollmentStatus;
        },

        enabled: !!userId,
    });

    const enrollMutation = useMutation({
        mutationFn: async (courseId: string) => {
            const { data, error } = await createEnrollment({
                user_id: userId,
                course_id: courseId,
            });
            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            toast.success('Successfully enrolled in the course!');
            queryClient.invalidateQueries({ queryKey: ['shared-courses', userId] });
            queryClient.invalidateQueries({ queryKey: ['my-courses', userId] });
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to enroll in the course.');
        }
    });

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-48 rounded-[2rem] bg-slate-100 animate-pulse" />
                ))}
            </div>
        );
    }

    if (!sharedCourses || sharedCourses.length === 0) {
        return null;
    }

    // Group courses by teacher name
    const groupedByTeacher = (sharedCourses || []).reduce((acc: any, sc: any) => {
        // Robustly handle joined profile data
        const profile = Array.isArray(sc.profiles) ? sc.profiles[0] : sc.profiles;
        const teacherName = profile?.full_name || 'Teacher';
        
        console.log(`DEBUG: processing sc for teacher: ${teacherName}`, sc);

        if (!acc[teacherName]) {
            acc[teacherName] = [];
        }
        // Avoid duplicate courses from different classes of the same teacher
        if (!acc[teacherName].some((item: any) => item.course_id === sc.course_id)) {
            acc[teacherName].push(sc);
        }
        return acc;
    }, {});



    console.log('DEBUG: Rendering categories keys:', Object.keys(groupedByTeacher));
    
    return (
        <div className="space-y-16 mt-12 pb-24">
            {Object.keys(groupedByTeacher).map((teacherName) => (
                <section key={teacherName} className="space-y-8 bg-white border-4 border-indigo-600 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden" aria-labelledby={`shared-by-${teacherName.toLowerCase().replace(/\s+/g, '-')}`}>
                    {/* Visual accent */}
                    <div className="absolute top-0 left-0 w-full h-2 bg-indigo-600" aria-hidden="true" />
                    
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div className="flex items-center gap-6">
                            <div className="p-4 bg-indigo-600 rounded-3xl shadow-xl shadow-indigo-200 ring-8 ring-indigo-50">
                                <User className="w-8 h-8 text-white" aria-hidden="true" />
                            </div>
                            <div>
                                <h2 id={`shared-by-${teacherName.toLowerCase().replace(/\s+/g, '-')}`} className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">
                                    Courses Shared by <span className="text-indigo-600">{teacherName}</span>
                                </h2>
                                <p className="text-base text-slate-600 font-bold mt-2 flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500" aria-hidden="true" />
                                    Instructor Recommended Content
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">


                        {groupedByTeacher[teacherName].map((sc: any) => (
                            <Card
                                key={`${sc.id}-${sc.course_id}`}
                                className="group hover:shadow-[0_20px_50px_rgba(79,70,229,0.1)] hover:-translate-y-2 transition-all duration-500 border-none shadow-xl shadow-slate-200/40 bg-white/80 backdrop-blur-sm overflow-hidden flex flex-col rounded-[2rem]"
                            >
                                <div className="h-40 relative overflow-hidden">
                                    {sc.courses?.thumbnail_url ? (
                                        <ResponsiveImage
                                            src={sc.courses.thumbnail_url}
                                            alt={sc.courses.title}
                                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                        />

                                    ) : (
                                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-50 text-indigo-200">
                                            <BookOpen className="h-12 w-12" aria-hidden="true" />
                                        </div>
                                    )}

                                    {/* Stage Badge */}
                                    <div className="absolute top-4 right-4">
                                        <span className="px-3 py-1.5 rounded-full bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg">
                                            {sc.courses?.dreyfus_stage}
                                        </span>
                                    </div>
                                </div>

                                <CardContent className="p-6 flex-1 flex flex-col bg-gradient-to-b from-white to-slate-50/50">
                                    <h3 className="font-black text-slate-900 text-lg mb-2 line-clamp-1 leading-tight uppercase tracking-tight">
                                        {sc.courses?.title}
                                    </h3>
                                    <p className="text-xs text-slate-600 font-bold mb-6 line-clamp-2 italic leading-relaxed">
                                        {sc.courses?.description ? stripHtml(sc.courses.description) : 'Recommended for your class.'}
                                    </p>

                                    <Button
                                        variant={sc.isEnrolled ? "outline" : "default"}
                                        className={cn(
                                            "w-full font-black text-[10px] tracking-widest uppercase py-6 rounded-2xl transition-all duration-300",
                                            sc.isEnrolled
                                                ? "border-emerald-100 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:border-emerald-200"
                                                : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-[0_10px_20px_rgba(79,70,229,0.2)] hover:shadow-[0_15px_30px_rgba(79,70,229,0.3)]"
                                        )}
                                        disabled={enrollMutation.isPending && enrollMutation.variables === sc.course_id}
                                        onClick={() => {
                                            if (sc.isEnrolled) {
                                                router.push(`/courses/${sc.courses.slug}`);
                                            } else {
                                                enrollMutation.mutate(sc.course_id);
                                            }
                                        }}
                                    >
                                        {enrollMutation.isPending && enrollMutation.variables === sc.course_id ? (
                                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                        ) : sc.isEnrolled ? (
                                            <>
                                                <CheckCircle2 className="mr-2 h-4 w-4" aria-hidden="true" />
                                                Continue Journey
                                            </>
                                        ) : (
                                            <>
                                                <PlusCircle className="mr-2 h-4 w-4" aria-hidden="true" />
                                                Enroll Now
                                            </>
                                        )}
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    );
}
