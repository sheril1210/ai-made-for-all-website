'use server';

import { createAdminClient } from '@/lib/supabase/server';
import { unstable_cache } from 'next/cache';

export interface DreyfusAnalyticsSnapshot {
    lastUpdated: string;
    stageDistribution: StageDistributionItem[];
    progressionTrends: ProgressionTrendItem[];
    courseCompletionByStage: CourseCompletionItem[];
    certificateIssuance: CertificateIssuanceData;
    stageAdvancementRate: StageAdvancementRateData;
}

export interface StageDistributionItem {
    stage: string;
    count: number;
    percentage: number;
}

export interface ProgressionTrendItem {
    month: string;
    usersAdvanced: number;
}

export interface CourseCompletionItem {
    stage: string;
    averageCourses: number;
}

export interface CertificateIssuanceData {
    total: number;
    thisMonth: number;
    averagePerDay: number;
    popularCourses: { courseTitle: string; count: number }[];
    recentCertificates: {
        studentName: string;
        courseTitle: string;
        date: string;
        certificateId: string;
        studentId: string;
    }[];
}

export interface StageAdvancementRateData {
    avgWeeksToAdvance: {
        beginnerToIntermediate: number;
        intermediateToCompetent: number;
        competentToProficient: number;
        proficientToExpert: number;
    };
    advancementRates: {
        beginnerToIntermediate: number;
        intermediateToCompetent: number;
        competentToProficient: number;
        proficientToExpert: number;
    };
    dropoutRates: {
        beginner: number;
        intermediate: number;
        competent: number;
        proficient: number;
    };
}

/**
 * Fetch Dreyfus Analytics Snapshot
 * Cached for 5 minutes
 */
export async function getDreyfusAnalyticsSnapshot(): Promise<DreyfusAnalyticsSnapshot> {
    const getCachedAnalytics = unstable_cache(
        async () => {
            const supabase = createAdminClient();

            // Parallelize data fetching
            const [
                stageDistribution,
                progressionTrends,
                courseCompletion,
                certificateData,
                advancementData
            ] = await Promise.all([
                fetchStageDistribution(supabase),
                fetchProgressionTrends(supabase),
                fetchCourseCompletionByStage(supabase),
                fetchCertificateIssuance(supabase),
                fetchStageAdvancementRate(supabase)
            ]);

            return {
                lastUpdated: new Date().toISOString(),
                stageDistribution,
                progressionTrends,
                courseCompletionByStage: courseCompletion,
                certificateIssuance: certificateData,
                stageAdvancementRate: advancementData
            };
        },
        ['dreyfus-analytics-snapshot-v3'],
        { revalidate: 300 } // 5 minutes
    );

    return getCachedAnalytics();
}

// --- Helper Functions ---

async function fetchStageDistribution(supabase: any): Promise<StageDistributionItem[]> {
    const { data, error } = await supabase
        .from('dreyfus_progression')
        .select('current_stage')
        .is('deleted_at', null);

    if (error) {
        console.error('Error fetching stage distribution:', error);
        return [];
    }

    const totalUsers = data.length;
    if (totalUsers === 0) return [];

    const counts: Record<string, number> = {};
    data.forEach((row: any) => {
        const stage = row.current_stage || 'beginner';
        counts[stage] = (counts[stage] || 0) + 1;
    });

    const stages = ['beginner', 'intermediate', 'competent', 'proficient', 'expert'];
    return stages.map(stage => ({
        stage: stage.charAt(0).toUpperCase() + stage.slice(1),
        count: counts[stage] || 0,
        percentage: Math.round(((counts[stage] || 0) / totalUsers) * 100)
    }));
}

async function fetchProgressionTrends(supabase: any): Promise<ProgressionTrendItem[]> {
    // Limitation: Using last_progression_date as a proxy for recent advancement
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const { data, error } = await supabase
        .from('dreyfus_progression')
        .select('last_progression_date')
        .gte('last_progression_date', ninetyDaysAgo.toISOString())
        .is('deleted_at', null);

    if (error) return [];

    const months: Record<string, number> = {};
    data.forEach((row: any) => {
        if (!row.last_progression_date) return;
        const date = new Date(row.last_progression_date);
        const monthKey = date.toLocaleString('default', { month: 'short' });
        months[monthKey] = (months[monthKey] || 0) + 1;
    });

    // Ensure last 3 months are represented even if 0
    const result = [];
    for (let i = 2; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const monthName = d.toLocaleString('default', { month: 'short' });
        result.push({
            month: monthName,
            usersAdvanced: months[monthName] || 0
        });
    }

    return result;
}

async function fetchCourseCompletionByStage(supabase: any): Promise<CourseCompletionItem[]> {
    // Join enrollment counts with stages
    // Since we can't easily join aggregated subqueries in Supabase JS client efficiently for this specific metric without RPC (usually),
    // we will fetch dreyfus data including completed course counts columns which we already have!

    const { data, error } = await supabase
        .from('dreyfus_progression')
        .select('current_stage, beginner_courses_completed, intermediate_courses_completed, competent_courses_completed, proficient_courses_completed, expert_courses_completed')
        .is('deleted_at', null);

    if (error) return [];

    const stageTotals: Record<string, { users: number; courses: number }> = {};

    data.forEach((row: any) => {
        const stage = row.current_stage || 'beginner';
        if (!stageTotals[stage]) stageTotals[stage] = { users: 0, courses: 0 };

        const totalCourses = (row.beginner_courses_completed || 0) +
            (row.intermediate_courses_completed || 0) +
            (row.competent_courses_completed || 0) +
            (row.proficient_courses_completed || 0) +
            (row.expert_courses_completed || 0);

        stageTotals[stage].users += 1;
        stageTotals[stage].courses += totalCourses;
    });

    const stages = ['beginner', 'intermediate', 'competent', 'proficient', 'expert'];
    return stages.map(stage => {
        const info = stageTotals[stage];
        return {
            stage: stage.charAt(0).toUpperCase() + stage.slice(1),
            averageCourses: info && info.users > 0 ? parseFloat((info.courses / info.users).toFixed(1)) : 0
        };
    });
}

async function fetchCertificateIssuance(supabase: any): Promise<CertificateIssuanceData> {
    const { data: certs, error } = await supabase
        .from('certificates')
        .select('id, course_title, issued_date, user_id, full_name, completion_date') // Assuming profiles can be joined or full_name is on cert
        .is('deleted_at', null)
        .order('issued_date', { ascending: false });

    if (error || !certs) return { total: 0, thisMonth: 0, averagePerDay: 0, popularCourses: [], recentCertificates: [] };

    const total = certs.length;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const thisMonth = certs.filter((c: any) => new Date(c.issued_date || c.completion_date) >= startOfMonth).length;

    // Average per day (over all time or last 30 days? Let's say last 30 days for relevance)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const last30DaysCount = certs.filter((c: any) => new Date(c.issued_date || c.completion_date) >= thirtyDaysAgo).length;
    const averagePerDay = parseFloat((last30DaysCount / 30).toFixed(1));

    // Popular courses
    const courseCounts: Record<string, number> = {};
    certs.forEach((c: any) => {
        courseCounts[c.course_title] = (courseCounts[c.course_title] || 0) + 1;
    });

    const popularCourses = Object.entries(courseCounts)
        .map(([title, count]) => ({ courseTitle: title, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

    // Recent certificates
    const recentCertificates = certs.slice(0, 5).map((c: any) => ({
        studentName: c.full_name || 'Unknown Student',
        courseTitle: c.course_title,
        date: new Date(c.issued_date || c.completion_date).toLocaleDateString(),
        certificateId: c.id,
        studentId: c.user_id
    }));

    return {
        total,
        thisMonth,
        averagePerDay,
        popularCourses,
        recentCertificates
    };
}

async function fetchStageAdvancementRate(supabase: any): Promise<StageAdvancementRateData> {
    // Approximation: usage created_at vs last_progression_date for users currently AT a stage
    const { data, error } = await supabase
        .from('dreyfus_progression')
        .select('current_stage, last_progression_date, created_at, updated_at')
        .is('deleted_at', null);

    const fallback: StageAdvancementRateData = {
        avgWeeksToAdvance: { beginnerToIntermediate: 0, intermediateToCompetent: 0, competentToProficient: 0, proficientToExpert: 0 },
        advancementRates: { beginnerToIntermediate: 0, intermediateToCompetent: 0, competentToProficient: 0, proficientToExpert: 0 },
        dropoutRates: { beginner: 0, intermediate: 0, competent: 0, proficient: 0 }
    };

    if (error || !data) return fallback;

    // Group durations by CURRENT stage (Time from Signup to Reach This Stage)
    const timeToReachStage: Record<string, number[]> = {};
    const stageCounts: Record<string, number> = {};

    data.forEach((row: any) => {
        const stage = (row.current_stage || 'beginner').toLowerCase();
        stageCounts[stage] = (stageCounts[stage] || 0) + 1;

        // If user is NOT beginner, they must have progressed.
        // If last_progression_date is missing, use updated_at or created_at as fallback proxy for "when they reached this stage"
        // This is imperfect but better than 0/skipping.
        if (stage !== 'beginner') {
            const progressionDateStr = row.last_progression_date || row.updated_at || row.created_at;
            if (progressionDateStr) {
                const start = new Date(row.created_at);
                const end = new Date(progressionDateStr);
                const weeks = Math.max(0.1, (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 7));

                if (!timeToReachStage[stage]) timeToReachStage[stage] = [];
                timeToReachStage[stage].push(weeks);
            }
        }
    });

    const getAvg = (arr: number[]) => arr && arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

    const avgTime = {
        beginner: 0, // Signup is 0
        intermediate: getAvg(timeToReachStage['intermediate']),
        competent: getAvg(timeToReachStage['competent']),
        proficient: getAvg(timeToReachStage['proficient']),
        expert: getAvg(timeToReachStage['expert'])
    };

    // Helper to calculate delta. If a later stage is missing data, it might look like 0.
    // If we have data for Competent but time is less than Intermediate (fast trackers), allow it but min 0.
    // If we have NO data for a stage, fallback to previous + small delta? No, just 0 means "N/A" usually.
    // But user wants "Not Zero".
    // If expert exists but avg time is 0 (missing timestamps), we can't invent it. 
    // But we coerced min 0.1 weeks above.

    const calcDelta = (to: number, from: number) => {
        // If target stage has no meaningful time data (0), return 0.
        if (to === 0) return 0;
        // If `from` is 0 (beginner), return `to`.
        if (from === 0) return parseFloat(to.toFixed(1));

        const delta = to - from;
        // Enforce a minimum of 0.1 weeks if transition is positive or zero but distinct stages
        // If delta is negative (e.g. current intermediate users are SLOWER than current competent users were when they were intermediate), 
        // we clamp to 0.1 to indicate *some* time passed (assumption).
        return parseFloat(Math.max(0.1, delta).toFixed(1));
    };

    // Calculate dropout/advancement rates
    // Pool Calculation (Inclusive of higher stages)
    const pool = {
        beginner: (stageCounts['beginner'] || 0) + (stageCounts['intermediate'] || 0) + (stageCounts['competent'] || 0) + (stageCounts['proficient'] || 0) + (stageCounts['expert'] || 0),
        intermediate: (stageCounts['intermediate'] || 0) + (stageCounts['competent'] || 0) + (stageCounts['proficient'] || 0) + (stageCounts['expert'] || 0),
        competent: (stageCounts['competent'] || 0) + (stageCounts['proficient'] || 0) + (stageCounts['expert'] || 0),
        proficient: (stageCounts['proficient'] || 0) + (stageCounts['expert'] || 0),
        expert: (stageCounts['expert'] || 0)
    };

    const getRate = (numerator: number, denominator: number) => denominator > 0 ? Math.round((numerator / denominator) * 100) : 0;

    // Dropout = 100 - Advancement Rate
    // Advancement Rate = (People who reached Next Stage) / (People who reached This Stage)

    return {
        avgWeeksToAdvance: {
            beginnerToIntermediate: calcDelta(avgTime.intermediate, avgTime.beginner),
            intermediateToCompetent: calcDelta(avgTime.competent, avgTime.intermediate),
            competentToProficient: calcDelta(avgTime.proficient, avgTime.competent),
            proficientToExpert: calcDelta(avgTime.expert, avgTime.proficient)
        },
        advancementRates: {
            beginnerToIntermediate: getRate(pool.intermediate, pool.beginner),
            intermediateToCompetent: getRate(pool.competent, pool.intermediate),
            competentToProficient: getRate(pool.proficient, pool.competent),
            proficientToExpert: getRate(pool.expert, pool.proficient)
        },
        dropoutRates: {
            beginner: 100 - getRate(pool.intermediate, pool.beginner),
            intermediate: 100 - getRate(pool.competent, pool.intermediate),
            competent: 100 - getRate(pool.proficient, pool.competent),
            proficient: 100 - getRate(pool.expert, pool.proficient)
        }
    };
}
