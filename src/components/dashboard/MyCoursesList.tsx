'use client';

import { createClient } from '@/lib/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowRight, BookOpen } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn, stripHtml } from '@/lib/utils';

interface MyCoursesListProps {
    userId: string;
}

export function MyCoursesList({ userId }: MyCoursesListProps) {
    const router = useRouter();
    const supabase = createClient();

    const { data: courses, isLoading } = useQuery({
        queryKey: ['my-courses', userId],
        queryFn: async () => {
            const { data, error } = await supabase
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
            description
          )
        `)
                .eq('user_id', userId)
                .neq('status', 'dropped') // Exclude dropped
                .is('deleted_at', null)
                .order('last_accessed_at', { ascending: false });

            if (error) throw error;
            return data;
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
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-black text-slate-900">My Courses</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {courses.map((enrollment: any) => (
                    <Card
                        key={enrollment.course_id}
                        className="group cursor-pointer hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border-none shadow-lg shadow-slate-200/50 overflow-hidden flex flex-col"
                        onClick={() => router.push(`/courses/${enrollment.courses.slug}`)}
                    >
                        <div className="h-40 bg-slate-100 relative overflow-hidden">
                            {enrollment.courses.thumbnail_url ? (
                                <img
                                    src={enrollment.courses.thumbnail_url}
                                    alt={enrollment.courses.title}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center bg-indigo-50 text-indigo-200">
                                    <BookOpen className="h-12 w-12" />
                                </div>
                            )}

                            {/* Progress Overlay */}
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-12">
                                <div className="flex items-end justify-between text-white">
                                    <span className="text-xs font-bold uppercase tracking-widest opacity-80">
                                        {enrollment.status === 'completed' ? 'Completed' : `${enrollment.progress_percentage}% Complete`}
                                    </span>
                                </div>
                                <Progress value={enrollment.progress_percentage} className="h-1 mt-2 bg-white/20" />
                            </div>
                        </div>

                        <CardContent className="p-5 flex-1 flex flex-col">
                            <h4 className="font-black text-slate-900 mb-2 line-clamp-1">{enrollment.courses.title}</h4>
                            <p className="text-xs text-slate-500 font-bold mb-4 line-clamp-2 flex-1">{stripHtml(enrollment.courses.description)}</p>

                            <Button
                                variant={enrollment.status === 'completed' ? 'outline' : 'default'}
                                className={cn(
                                    "w-full font-bold",
                                    enrollment.status === 'completed'
                                        ? "border-slate-200 text-slate-600 hover:bg-slate-50"
                                        : "bg-indigo-600 hover:bg-indigo-700 text-white"
                                )}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    router.push(`/courses/${enrollment.courses.slug}`);
                                    // Note: ideally we link to specific module, but for card generic link is safer unless we fetch progress for each
                                }}
                            >
                                {enrollment.status === 'completed' ? 'Review Course' : 'Continue'}
                                {enrollment.status !== 'completed' && <ArrowRight className="ml-2 h-4 w-4" />}
                            </Button>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
