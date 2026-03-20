// Overall Progress Component (Epic 4, Story 4.10)
'use client';

import * as React from 'react';
import { CircularProgress } from '@/components/ui/circular-progress';
import { Card, CardContent } from '@/components/ui/card';
import { Trophy, Clock, BookOpen, Star, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { useDreyfusProgression } from '@/hooks/useDreyfusProgression';

interface OverallStats {
    totalModulesCompleted: number;
    totalModulesTotal: number;
    totalTimeSeconds: number;
    overallPercentage: number;
    currentStage: string;
}

export function OverallProgress({ userId }: { userId: string }) {
    const supabase = createClient();
    const { progression } = useDreyfusProgression();

    // Fetch overall progress stats
    const { data: stats, isLoading } = useQuery({
        queryKey: ['overall-progress', userId],
        queryFn: async (): Promise<OverallStats> => {
            // 1. Get all enrollments for total courses/modules calculation
            // For simplicity/performance, we might want a dedicated RPC for this stats aggregation
            // But let's try to compose it from available tables first or assume an RPC exists/we create one.
            // Given constraints, I'll simulate "All Modules" from enrollments + module_progress

            // Fetch all module progress for this user
            const { data: progressData, error: progressError } = await supabase
                .from('module_progress')
                .select('status, time_spent_seconds, module_id')
                .eq('user_id', userId)
                .is('deleted_at', null);

            if (progressError) throw progressError;

            // Calculate totals
            const totalModulesCompleted = progressData?.filter((p: { status: string }) => p.status === 'completed').length || 0;
            const totalTimeSeconds = progressData?.reduce((acc: number, curr: { time_spent_seconds?: number }) => acc + (curr.time_spent_seconds || 0), 0) || 0;

            // For "Total Modules" count, we ideally need count of modules in *enrolled* courses.
            const { data: enrollments } = await supabase
                .from('enrollments')
                .select('course_id')
                .eq('user_id', userId)
                .is('deleted_at', null);

            let totalModulesTotal = 0;
            if (enrollments && enrollments.length > 0) {
                const courseIds = enrollments.map((e: { course_id: string }) => e.course_id);

                if (courseIds.length > 0) {
                    const { count } = await supabase
                        .from('modules')
                        .select('*', { count: 'exact', head: true })
                        .in('course_id', courseIds)
                        .is('deleted_at', null);

                    totalModulesTotal = count || 0;
                }
            }

            // Percentage
            const overallPercentage = totalModulesTotal > 0
                ? Math.round((totalModulesCompleted / totalModulesTotal) * 100)
                : 0;


            // Use real stage from hook, fallback to Novice if loading/error
            // We return a placeholder here, and override it in the component render
            const currentStage = 'Novice';

            return {
                totalModulesCompleted,
                totalModulesTotal,
                totalTimeSeconds,
                overallPercentage,
                currentStage
            };
        },
        enabled: !!userId,
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 30 * 60 * 1000, // 30 minutes
    });

    if (isLoading) {
        return (
            <Card className="border-none shadow-xl shadow-slate-200/50 bg-white h-full min-h-[200px] animate-pulse">
                <CardContent className="p-6 flex items-center justify-center">
                    <div className="h-32 w-32 rounded-full bg-slate-100" />
                </CardContent>
            </Card>
        );
    }

    if (!stats) return null;

    const hours = Math.floor(stats.totalTimeSeconds / 3600);

    // Helper for display
    const getStageDisplay = (stage: string | undefined) => {
        if (!stage) return { label: 'Novice', emoji: '🌱' };
        const label = stage.charAt(0).toUpperCase() + stage.slice(1);
        const emojis: Record<string, string> = {
            beginner: '🌱',
            intermediate: '🌿',
            competent: '🌳',
            proficient: '🌲',
            expert: '⭐',
        };
        return { label, emoji: emojis[stage] || '🌱' };
    };

    const stageInfo = getStageDisplay(progression?.current_stage);

    return (
        <Card className="border-none shadow-xl shadow-slate-200/50 bg-white relative overflow-hidden h-full">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 -mr-12 -mt-12 h-40 w-40 rounded-full bg-indigo-50 opacity-50 blur-3xl" />

            <CardContent className="p-6 relative z-10">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-amber-500" aria-hidden="true" />
                        Overall Statistics
                    </h3>
                    <div className="flex gap-4">
                        <Link
                            href="/my-learning/analytics"
                            className="text-xs font-black text-indigo-600 hover:text-indigo-700 uppercase tracking-widest flex items-center gap-1 group"
                            aria-label="View learning analytics"
                        >
                            Analytics
                            <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                        </Link>
                        <Link
                            href="/my-learning/certificates"
                            className="text-xs font-black text-indigo-600 hover:text-indigo-700 uppercase tracking-widest flex items-center gap-1 group"
                            aria-label="View certificates"
                        >
                            Certificates
                            <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                        </Link>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-8">
                    {/* Circular Progress */}
                    <div className="flex-shrink-0">
                        <CircularProgress
                            value={stats.overallPercentage}
                            size={140}
                            strokeWidth={12}
                            showPercentage={true}
                            label="Complete"
                        />
                    </div>

                    {/* Stats List */}
                    <div className="flex-1 space-y-5 w-full">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-blue-50 text-blue-600" aria-hidden="true">
                                    <BookOpen size={18} />
                                </div>
                                <div>
                                    <div className="text-xs font-bold uppercase tracking-wider text-slate-600">Modules</div>
                                    <div className="font-bold text-slate-900">
                                        <span className="text-blue-600">{stats.totalModulesCompleted}</span>
                                        <span className="text-slate-600 mx-1">/</span>
                                        {stats.totalModulesTotal} completed
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-purple-50 text-purple-600" aria-hidden="true">
                                    <Clock size={18} />
                                </div>
                                <div>
                                    <div className="text-xs font-bold uppercase tracking-wider text-slate-600">Time Spent</div>
                                    <div className="font-bold text-slate-900">{hours} hours learning</div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600" aria-hidden="true">
                                    <Star size={18} />
                                </div>
                                <div>
                                    <div className="text-xs font-bold uppercase tracking-wider text-slate-600">Current Stage</div>
                                    <div className="font-bold text-slate-900">{stageInfo.label} {stageInfo.emoji}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
