'use client';

import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, User, PlusCircle, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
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



    return (
        <div className="space-y-16 mt-12">
            {Object.keys(groupedByTeacher).map((teacherName) => (
                <div key={teacherName} className="space-y-8 glass-panel p-8 rounded-[3rem] bg-white/40 border border-white/20">
                    <div className="flex justify-between items-center px-4">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-200">
                                <User className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Courses Shared by {teacherName}</h2>
                                <p className="text-sm text-slate-500 font-medium mt-1 italic">Recommended by your instructor</p>
                            </div>
                        </div>
                        <div className="hidden lg:block h-px flex-1 mx-12 bg-indigo-100 opacity-30" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-2">

                        {groupedByTeacher[teacherName].map((sc: any) => (
                            <Card
                                key={`${sc.id}-${sc.course_id}`}
                                className="group hover:shadow-[0_20px_50px_rgba(79,70,229,0.1)] hover:-translate-y-2 transition-all duration-500 border-none shadow-xl shadow-slate-200/40 bg-white/80 backdrop-blur-sm overflow-hidden flex flex-col rounded-[2rem]"
                            >
                                <div className="h-40 relative overflow-hidden">
                                    {sc.courses?.thumbnail_url ? (
                                        <img
                                            src={sc.courses.thumbnail_url}
                                            alt={sc.courses.title}
                                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-50 text-indigo-200">
                                            <BookOpen className="h-12 w-12" />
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
                                    <h4 className="font-black text-slate-900 text-lg mb-2 line-clamp-1 leading-tight uppercase tracking-tight">
                                        {sc.courses?.title}
                                    </h4>
                                    <p className="text-xs text-slate-500 font-bold mb-6 line-clamp-2 italic leading-relaxed">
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
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : sc.isEnrolled ? (
                                            <>
                                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                                Continue Journey
                                            </>
                                        ) : (
                                            <>
                                                <PlusCircle className="mr-2 h-4 w-4" />
                                                Enroll Now
                                            </>
                                        )}
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}
