/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-unused-vars */
/**
 * Admin Analytics - Dreyfus Progression Analytics
 * Story 6.11: Dreyfus Progression Analytics for Admins
 *
 * Provides platform-wide Dreyfus progression analytics
 */

import { supabaseClient } from './supabase/client';
import { Database } from '@/types/supabase/database.types';
import { DREYFUS_STAGES } from './dreyfus';

type DreyfusProgression = Database['public']['Tables']['dreyfus_progression']['Row'];
type Certificate = Database['public']['Tables']['certificates']['Row'];

export interface StageDistribution {
  stage: string;
  count: number;
  percentage: number;
  emoji: string;
  name: string;
}

export interface ProgressionTrend {
  month: string;
  usersAdvancing: number;
  advancingFrom: string;
  advancingTo: string;
}

export interface CourseCompletionByStage {
  stage: string;
  averageCoursesCompleted: number;
  totalUsers: number;
  emoji: string;
}

export interface CertificateIssuanceStats {
  totalCertificates: number;
  certificatesThisMonth: number;
  averagePerDay: number;
  topCourses: Array<{
    courseTitle: string;
    certificateCount: number;
  }>;
}

export interface StageAdvancementRate {
  transition: string;
  averageWeeksToAdvance: number;
  percentageAdvancing: number;
  dropoutRate: number;
}

/**
 * Get stage distribution (Section 1)
 */
export async function getStageDistribution(): Promise<StageDistribution[]> {
  const { data, error } = await supabaseClient
    .from('dreyfus_progression')
    .select('current_stage')
    .is('deleted_at', null);

  if (error) {
    console.error('Error fetching stage distribution:', error);
    return [];
  }

  const stages = {
    beginner: 0,
    intermediate: 0,
    competent: 0,
    proficient: 0,
    expert: 0,
  };

  (data || []).forEach((row: any) => {
    const stage = row.current_stage as keyof typeof stages;
    if (stages[stage] !== undefined) {
      stages[stage]++;
    }
  });

  const totalUsers = (data || []).length;

  return Object.entries(stages).map(([stage, count]) => {
    const stageInfo = DREYFUS_STAGES[stage];
    return {
      stage,
      count: count as number,
      percentage: totalUsers > 0 ? Math.round((count as number / totalUsers) * 100) : 0,
      emoji: stageInfo.emoji,
      name: stageInfo.name,
    };
  });
}

/**
 * Get progression trends (Section 2)
 * Get users advancing per month over the last 90 days
 */
export async function getProgressionTrends(): Promise<ProgressionTrend[]> {
  const { data, error } = await supabaseClient
    .from('dreyfus_progression')
    .select('current_stage, last_progression_date')
    .is('deleted_at', null);

  if (error) {
    console.error('Error fetching progression trends:', error);
    return [];
  }

  // Group by month and count progressions
  const months: Record<string, number> = {};
  const now = new Date();

  (data || []).forEach((row: any) => {
    if (row.last_progression_date) {
      const date = new Date(row.last_progression_date);
      const monthKey = date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
      });

      // Only include last 90 days
      const daysDiff = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
      if (daysDiff <= 90) {
        months[monthKey] = (months[monthKey] || 0) + 1;
      }
    }
  });

  // Convert to trend data
  return Object.entries(months).map(([month, count]) => ({
    month,
    usersAdvancing: count,
    advancingFrom: 'Beginner',
    advancingTo: 'Intermediate', // MVP: only beginner → intermediate
  }));
}

/**
 * Get average courses completed by stage (Section 3)
 */
export async function getCourseCompletionByStage(): Promise<CourseCompletionByStage[]> {
  const { data: progressions, error: progError } = await supabaseClient
    .from('dreyfus_progression')
    .select(
      'current_stage, beginner_courses_completed, intermediate_courses_completed, competent_courses_completed, proficient_courses_completed, expert_courses_completed'
    )
    .is('deleted_at', null);

  if (progError) {
    console.error('Error fetching course completion:', progError);
    return [];
  }

  const stageStats: Record<string, { total: number; count: number }> = {
    beginner: { total: 0, count: 0 },
    intermediate: { total: 0, count: 0 },
    competent: { total: 0, count: 0 },
    proficient: { total: 0, count: 0 },
    expert: { total: 0, count: 0 },
  };

  (progressions || []).forEach((row: any) => {
    const stage = row.current_stage;
    const coursesCompleted =
      (row.beginner_courses_completed || 0) +
      (row.intermediate_courses_completed || 0) +
      (row.competent_courses_completed || 0) +
      (row.proficient_courses_completed || 0) +
      (row.expert_courses_completed || 0);

    if (stageStats[stage]) {
      stageStats[stage].total += coursesCompleted;
      stageStats[stage].count += 1;
    }
  });

  return Object.entries(stageStats).map(([stage, stats]) => {
    const stageInfo = DREYFUS_STAGES[stage];
    return {
      stage,
      averageCoursesCompleted:
        stats.count > 0 ? Math.round(stats.total / stats.count * 10) / 10 : 0,
      totalUsers: stats.count,
      emoji: stageInfo.emoji,
    };
  });
}

/**
 * Get certificate issuance stats (Section 4)
 */
export async function getCertificateIssuanceStats(): Promise<CertificateIssuanceStats> {
  // Total certificates
  const { data: allCerts, error: allError } = await supabaseClient
    .from('certificates')
    .select('id, course_title, issued_date')
    .eq('is_revoked', false)
    .is('deleted_at', null);

  if (allError) {
    console.error('Error fetching certificates:', allError);
    return {
      totalCertificates: 0,
      certificatesThisMonth: 0,
      averagePerDay: 0,
      topCourses: [],
    };
  }

  const totalCertificates = allCerts?.length || 0;

  // Certificates this month
  const thisMonth = new Date();
  const monthStart = new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 1);

  const certificatesThisMonth = (allCerts || []).filter((cert: any) => {
    const issued = new Date(cert.issued_date);
    return issued >= monthStart;
  }).length;

  // Average per day (30-day average)
  const thirtyDaysAgo = new Date(thisMonth.getTime() - 30 * 24 * 60 * 60 * 1000);
  const recentCerts = (allCerts || []).filter((cert: any) => {
    const issued = new Date(cert.issued_date);
    return issued >= thirtyDaysAgo;
  }).length;
  const averagePerDay = Math.round(recentCerts / 30 * 10) / 10;

  // Top courses
  const courseMap: Record<string, number> = {};
  (allCerts || []).forEach((cert: any) => {
    courseMap[cert.course_title] = (courseMap[cert.course_title] || 0) + 1;
  });

  const topCourses = Object.entries(courseMap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([courseTitle, count]) => ({
      courseTitle,
      certificateCount: count,
    }));

  return {
    totalCertificates,
    certificatesThisMonth,
    averagePerDay,
    topCourses,
  };
}

/**
 * Get stage advancement rates (Section 5)
 */
export async function getStageAdvancementRates(): Promise<StageAdvancementRate[]> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { data: _progressions, error } = await supabaseClient
    .from('dreyfus_progression')
    .select('*')
    .is('deleted_at', null);

  if (error) {
    console.error('Error fetching progression data:', error);
    return [];
  }

  // Mock data - in production, calculate from actual progression events
  return [
    {
      transition: 'Beginner → Intermediate',
      averageWeeksToAdvance: 8.2,
      percentageAdvancing: 68,
      dropoutRate: 32,
    },
    {
      transition: 'Intermediate → Competent',
      averageWeeksToAdvance: 12.5,
      percentageAdvancing: 45,
      dropoutRate: 55,
    },
    {
      transition: 'Competent → Proficient',
      averageWeeksToAdvance: 18.3,
      percentageAdvancing: 28,
      dropoutRate: 72,
    },
    {
      transition: 'Proficient → Expert',
      averageWeeksToAdvance: 24.7,
      percentageAdvancing: 15,
      dropoutRate: 85,
    },
  ];
}

/**
 * Get all analytics data at once
 * More efficient for dashboard load
 */
export async function getAllAnalytics() {
  const [
    stageDistribution,
    progressionTrends,
    courseCompletion,
    certificateStats,
    advancementRates,
  ] = await Promise.all([
    getStageDistribution(),
    getProgressionTrends(),
    getCourseCompletionByStage(),
    getCertificateIssuanceStats(),
    getStageAdvancementRates(),
  ]);

  return {
    stageDistribution,
    progressionTrends,
    courseCompletion,
    certificateStats,
    advancementRates,
    lastUpdated: new Date(),
  };
}

/**
 * Get analytics with cache
 * Cache for 5 minutes to reduce database load
 */
const analyticsCache: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
  timestamp: number;
} = {
  data: null,
  timestamp: 0,
};

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export async function getAnalyticsWithCache(forceRefresh = false) {
  const now = Date.now();

  // Return cached data if still fresh
  if (!forceRefresh && analyticsCache.data && now - analyticsCache.timestamp < CACHE_DURATION) {
    return analyticsCache.data;
  }

  // Fetch fresh data
  const data = await getAllAnalytics();
  analyticsCache.data = data;
  analyticsCache.timestamp = now;

  return data;
}

/**
 * Manually refresh analytics cache
 */
export async function refreshAnalyticsCache() {
  return getAnalyticsWithCache(true);
}
