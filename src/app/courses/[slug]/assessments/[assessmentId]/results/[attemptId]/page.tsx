'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle2, XCircle, ArrowRight, Loader2 } from 'lucide-react';

export default function AssessmentResultsPage() {
    const params = useParams();
    const router = useRouter();
    const assessmentId = params.assessmentId as string;
    const attemptId = params.attemptId as string;
    const courseId = params.courseId as string; // Check if slug or courseId
    const slug = params.slug as string;

    const [loading, setLoading] = useState(true);
    const [result, setResult] = useState<any>(null);
    const supabase = createClient();

    useEffect(() => {
        async function fetchResult() {
            try {
                const { data, error } = await supabase
                    .from('student_assessment_attempts')
                    .select('*, assessments(title, passing_score)')
                    .eq('id', attemptId)
                    .single();

                if (error) throw error;
                setResult(data);
            } catch (error) {
                console.error('Error fetching result:', error);
            } finally {
                setLoading(false);
            }
        }
        fetchResult();
    }, [attemptId]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="animate-spin text-indigo-600" size={32} />
            </div>
        );
    }

    if (!result) return <div>Result not found</div>;

    const isPassed = result.passed;
    const score = result.score;
    const passingScore = result.assessments?.passing_score || 70;

    return (
        <div className="container mx-auto py-12 px-4 max-w-2xl">
            <Card className="border-2 border-slate-100 shadow-xl overflow-hidden rounded-3xl">
                <div className={`p-8 text-center ${result.score === null ? 'bg-amber-50' : isPassed ? 'bg-emerald-50' : 'bg-rose-50'}`}>
                    <div className={`mx-auto w-24 h-24 rounded-full flex items-center justify-center mb-6 ${result.score === null ? 'bg-amber-100 text-amber-600' : isPassed ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                        {result.score === null ? <CheckCircle2 size={48} /> : isPassed ? <CheckCircle2 size={48} /> : <XCircle size={48} />}
                    </div>
                    <h1 className={`text-3xl font-black uppercase italic tracking-tight mb-2 ${result.score === null ? 'text-amber-900' : isPassed ? 'text-emerald-900' : 'text-rose-900'}`}>
                        {result.score === null ? 'Submission Pending Review' : isPassed ? 'Assessment Passed!' : 'Assessment Failed'}
                    </h1>
                    <p className={`font-bold text-lg ${result.score === null ? 'text-amber-700' : isPassed ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {result.score === null ? 'Your assignment has been submitted for grading.' : `You scored ${score}%`}
                    </p>
                    {result.score !== null && (
                        <p className="text-sm font-medium opacity-70 mt-1">
                            Passing score: {passingScore}%
                        </p>
                    )}
                </div>

                <CardContent className="p-8 space-y-6">
                    <div className="space-y-2 text-center">
                        <h3 className="font-black text-slate-900 text-lg uppercase">
                            {result.assessments?.title}
                        </h3>
                        <p className="text-slate-500 font-medium text-sm">
                            Completed on {new Date(result.submitted_at).toLocaleDateString()}
                        </p>
                    </div>

                    <div className="pt-4 flex flex-col gap-3">
                        <Button
                            onClick={() => router.push(`/courses/${slug}`)}
                            className="w-full h-14 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest text-xs rounded-xl shadow-lg shadow-indigo-500/20 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 transition-all"
                        >
                            <ArrowRight size={16} className="mr-2" />
                            Return to Course
                        </Button>

                        {!isPassed && result.score !== null && (
                            <Button
                                variant="ghost"
                                onClick={() => router.push(`/courses/${slug}/assessments/${assessmentId}`)}
                                className="w-full h-12 text-slate-400 hover:text-indigo-600 font-bold uppercase tracking-widest text-[10px]"
                            >
                                Try Again
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
