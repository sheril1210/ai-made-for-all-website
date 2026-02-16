/**
 * Dreyfus Progression System
 * Manages user skill progression through Dreyfus stages
 * Stories: 6.1, 6.2, 6.3, 6.9, 6.11
 */

import { supabaseClient } from './supabase/client';
import { Database } from '@/types/supabase/database.types';

type DreyfusProgression = Database['public']['Tables']['dreyfus_progression']['Row'];
type Certificate = Database['public']['Tables']['certificates']['Row'];

export interface DreyfusStage {
  name: string;
  emoji: string;
  description: string;
  order: number;
}

export const DREYFUS_STAGES: Record<string, DreyfusStage> = {
  beginner: { name: 'Beginner', emoji: '🌱', description: 'Getting started', order: 1 },
  intermediate: { name: 'Intermediate', emoji: '🌿', description: 'Building skills', order: 2 },
  competent: { name: 'Competent', emoji: '🌳', description: 'Advanced knowledge', order: 3 },
  proficient: { name: 'Proficient', emoji: '🏆', description: 'Expert level', order: 4 },
  expert: { name: 'Expert', emoji: '⭐', description: 'Master level', order: 5 },
};

/**
 * Get user's Dreyfus progression
 * Story 6.2: Dreyfus Progression Tracker Dashboard Visualization
 */
export async function getUserDreyfusProgression(userId: string) {
  const { data, error } = await supabaseClient
    .from('dreyfus_progression')
    .select('*')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      // Create default progression
      return createDreyfusProgression(userId);
    }
    console.error('Error fetching Dreyfus progression:', error);
    throw new Error(`Failed to fetch progression: ${error.message}`);
  }

  return data as DreyfusProgression;
}

/**
 * Create initial Dreyfus progression for a new user
 */
export async function createDreyfusProgression(userId: string) {
  const { data, error } = await supabaseClient
    .from('dreyfus_progression')
    .insert({
      user_id: userId,
      current_stage: 'beginner',
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating Dreyfus progression:', error);
    throw new Error(`Failed to create progression: ${error.message}`);
  }

  return data as DreyfusProgression;
}

/**
 * Get user's learning history with certificates
 * Story 6.9: Dreyfus Progression History & Timeline
 */
export async function getUserLearningHistory(userId: string) {
  const { data, error } = await supabaseClient
    .from('certificates')
    .select('*')
    .eq('user_id', userId)
    .eq('is_revoked', false)
    .is('deleted_at', null)
    .order('completion_date', { ascending: false });

  if (error) {
    console.error('Error fetching learning history:', error);
    return [];
  }

  return data as Certificate[];
}

/**
 * Get learning history with milestone markers
 * Includes stage advancement events
 */
export async function getUserLearningHistoryWithMilestones(userId: string) {
  const history = await getUserLearningHistory(userId);
  const progression = await getUserDreyfusProgression(userId);

  // Group certificates by stage and add milestone markers
  const staged = new Map<string, Certificate[]>();

  history.forEach((cert) => {
    if (!staged.has(cert.dreyfus_stage)) {
      staged.set(cert.dreyfus_stage, []);
    }
    staged.get(cert.dreyfus_stage)?.push(cert);
  });

  return {
    certificates: history,
    currentProgression: progression,
    stageGroups: Object.fromEntries(staged),
  };
}

/**
 * Get learning statistics for a user
 * Story 6.9: Summary stats at top of history page
 */
export async function getUserLearningStatistics(userId: string) {
  const progression = await getUserDreyfusProgression(userId);
  const certificates = await getUserLearningHistory(userId);

  // Get enrollment data
  const { data: enrollments } = await supabaseClient
    .from('enrollments')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'completed')
    .is('deleted_at', null);

  // Get assessment data
  const { data: assessments } = await supabaseClient
    .from('student_assessment_attempts')
    .select('*')
    .eq('user_id', userId)
    .eq('passed', true)
    .is('deleted_at', null);

  // Get module progress data for learning hours
  const { data: moduleProgress } = await supabaseClient
    .from('module_progress')
    .select('time_spent_seconds')
    .eq('user_id', userId)
    .eq('status', 'completed')
    .is('deleted_at', null);

  const totalLearningHours = moduleProgress
    ? Math.round(moduleProgress.reduce((sum, m) => sum + (m.time_spent_seconds || 0), 0) / 3600)
    : 0;

  return {
    totalCoursesCompleted: enrollments?.length || 0,
    totalAssessmentsPassed: assessments?.length || 0,
    totalLearningHours,
    currentDreyfusStage: progression.current_stage,
    lastProgressionDate: progression.last_progression_date,
    totalCertificatesEarned: certificates.length,
  };
}

/**
 * Get stage advancement requirements
 */
export async function getStageRequirements(stage: string) {
  const { data, error } = await supabaseClient
    .from('dreyfus_stage_requirements')
    .select('*')
    .eq('stage', stage)
    .single();

  if (error) {
    console.error('Error fetching stage requirements:', error);
    return null;
  }

  return data;
}

/**
 * Calculate user's progress towards next stage
 */
export async function getProgressTowardNextStage(userId: string) {
  const progression = await getUserDreyfusProgression(userId);
  const currentStage = progression.current_stage;

  const requirements = await getStageRequirements(currentStage);
  if (!requirements) return null;

  return {
    currentStage,
    nextStage: requirements.next_stage,
    coursesCompleted: progression[`${currentStage}_courses_completed` as keyof DreyfusProgression] || 0,
    coursesRequired: requirements.required_courses,
    assessmentsCompleted: progression.total_assessments_passed,
    assessmentsRequired: requirements.required_assessments,
    progress: Math.min(
      100,
      Math.round(
        ((progression[`${currentStage}_courses_completed` as keyof DreyfusProgression] || 0) /
          requirements.required_courses) *
          50 +
          (progression.total_assessments_passed / requirements.required_assessments) * 50
      )
    ),
  };
}

/**
 * Format Dreyfus stage for display
 */
export function formatDreyfusStage(stage: string): string {
  const stageInfo = DREYFUS_STAGES[stage];
  if (!stageInfo) return stage;

  return `${stageInfo.emoji} ${stageInfo.name}`;
}

/**
 * Get all Dreyfus statistics for admin analytics
 * Story 6.11: Dreyfus Progression Analytics for Admins
 */
export async function getPlatformDreyfusAnalytics() {
  // Get stage distribution
  const { data: progressions } = await supabaseClient
    .from('dreyfus_progression')
    .select('current_stage')
    .is('deleted_at', null);

  const stageDistribution = {
    beginner: 0,
    intermediate: 0,
    competent: 0,
    proficient: 0,
    expert: 0,
  };

  progressions?.forEach((p: any) => {
    stageDistribution[p.current_stage as keyof typeof stageDistribution]++;
  });

  const totalUsers = progressions?.length || 0;

  return {
    totalActiveUsers: totalUsers,
    stageDistribution: Object.entries(stageDistribution).map(([stage, count]) => ({
      stage,
      count,
      percentage: totalUsers > 0 ? Math.round((count / totalUsers) * 100) : 0,
      ...DREYFUS_STAGES[stage],
    })),
  };
}
