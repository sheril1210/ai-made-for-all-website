import { createSessionClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { BarChart2, Users, ArrowRight } from 'lucide-react';

export default async function TeacherAnalyticsOverviewPage() {
    const supabase = createSessionClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
        redirect('/login');
    }

    // Fetch classes for this teacher
    const { data: classes } = await supabase
        .from('teacher_classes')
        .select(`
            id,
            class_name,
            student_count:teacher_class_students(count)
        `)
        .eq('teacher_id', session.user.id)
        .is('deleted_at', null);

    return (
        <div className="container mx-auto py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    Analytics Dashboard
                </h1>
                <p className="text-muted-foreground mt-2 text-lg">
                    Select a class to view detailed performance metrics and student analytics.
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {classes && classes.length > 0 ? (
                    classes.map((cls: any) => (
                        <Card key={cls.id} className="group overflow-hidden border-none shadow-md hover:shadow-xl transition-all duration-300 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                            <CardHeader className="relative z-10">
                                <div className="flex items-center justify-between">
                                    <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                        <BarChart2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                        <Users className="h-4 w-4" />
                                        {cls.student_count?.[0]?.count || 0} students
                                    </div>
                                </div>
                                <CardTitle className="mt-4 text-xl group-hover:text-blue-600 transition-colors">
                                    {cls.class_name}
                                </CardTitle>
                                <CardDescription>
                                    Class-wide performance insights
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="relative z-10">
                                <Button asChild className="w-full mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-sm">
                                    <Link href={`/teacher/classes/${cls.id}/analytics`} className="flex items-center justify-center gap-2">
                                        View Insights
                                        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ))
                ) : (
                    <Card className="col-span-full py-12 flex flex-col items-center justify-center text-center opacity-70">
                        <Users className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-xl font-semibold">No classes found</h3>
                        <p className="text-muted-foreground max-w-sm mt-2">
                            You haven't created any classes yet. Create a class to start tracking student progress.
                        </p>
                        <Button asChild variant="outline" className="mt-6">
                            <Link href="/teacher/classes">Manage Classes</Link>
                        </Button>
                    </Card>
                )}
            </div>
        </div>
    );
}
