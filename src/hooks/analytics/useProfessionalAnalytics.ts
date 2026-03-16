/**
 * Professional Analytics Hook (Layer 1: Real-Time Aggregates)
 *
 * Data Source: real_time_aggregates (trigger-based updates)
 * Polling Frequency: 5 seconds
 * Target Latency: ≤10 seconds from activity to dashboard update
 *
 * Use Cases:
 * - Professional personal analytics dashboard
 * - Skill progress tracking
 * - Certificate showcase
 * - Learning trajectory timeline
 *
 * @see docs/architecture/analytics/realtime-architecture.md
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';

export interface ProfessionalAnalytics {
  user_id: string;
  total_courses_completed: number;
  total_certificates_earned: number;
  current_dreyfus_stage: string;
  total_learning_hours: number;
  latest_activity_at: string;
}

export interface ProfessionalSkill {
  skill_name: string;
  skill_category: string;
  proficiency_level: string;
  percentage_complete: number;
  courses_related_count: number;
}

export interface ProfessionalCertificate {
  certificate_id: string;
  course_title: string;
  earned_date: string;
  certificate_url: string;
  certificate_number: string;
}

export interface ProfessionalLearningTrajectory {
  event_type: 'course_completion' | 'certificate_earned' | 'stage_advancement';
  event_date: string;
  course_title: string;
  description: string;
  milestone_type: string;
}

export interface ProfessionalRecommendation {
  course_id: string;
  course_title: string;
  course_description: string;
  recommendation_reason: string;
  target_dreyfus_stage: string;
}

/**
 * Fetch professional summary analytics (real-time)
 *
 * @param userId - Professional's user ID
 * @returns React Query result with professional summary data
 */
export function useProfessionalAnalytics(userId: string) {
  return useQuery<ProfessionalAnalytics>({
    queryKey: ['professional-analytics', userId],
    queryFn: async () => {
      // Get real-time aggregates for all courses
      const { data: aggregates, error: aggregatesError } = await supabase
        .from('real_time_aggregates')
        .select('*')
        .eq('user_id', userId);

      if (aggregatesError) throw new Error(`Failed to fetch aggregates: ${aggregatesError.message}`);

      // Get certificates
      const { data: certificates, error: certError } = await supabase
        .from('certificates')
        .select('id')
        .eq('user_id', userId)
        .is('deleted_at', null);

      if (certError) throw new Error(`Failed to fetch certificates: ${certError.message}`);

      // Get user's current Dreyfus stage
      const { data: progression, error: progressionError } = await supabase
        .from('dreyfus_progression')
        .select('current_stage')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false })
        .limit(1)
        .single();

      if (progressionError && progressionError.code !== 'PGRST116') {
        throw new Error(`Failed to fetch progression: ${progressionError.message}`);
      }

      // Calculate totals
      const totalCoursesCompleted = (aggregates || []).filter(
        a => a.current_progress_percentage === 100
      ).length;

      // 2. Fetch total learning hours (Sum of seconds_spent across all real_time_aggregates)
      const { data: aggregateData, error: aggregateDataError } = await supabase
          .from('real_time_aggregates')
          .select('seconds_spent')
          .eq('user_id', userId);

      if (aggregateDataError) throw aggregateDataError;

      // Calculate total hours with fallback logic
      // Story 9.5: Ensure learning hours are non-zero if courses are completed
      const totalSecondsSpent = aggregateData?.reduce((acc, curr) => acc + (curr.seconds_spent || 0), 0) || 0;
      const hoursFromTime = totalSecondsSpent / 3600;

      // Fallback: If 0 hours but courses completed, estimate 2 hours per course
      const totalLearningHours = (hoursFromTime === 0 && totalCoursesCompleted > 0)
          ? totalCoursesCompleted * 2
          : Math.round(hoursFromTime);

      const latestActivity = (aggregates || []).reduce(
        (latest, a) => {
          const current = new Date(a.last_activity_at).getTime();
          const latestTime = new Date(latest).getTime();
          return current > latestTime ? a.last_activity_at : latest;
        },
        aggregates?.[0]?.last_activity_at || new Date().toISOString()
      );

      return {
        user_id: userId,
        total_courses_completed: totalCoursesCompleted,
        total_certificates_earned: certificates?.length || 0,
        current_dreyfus_stage: progression?.current_stage || 'Novice',
        total_learning_hours: totalLearningHours,
        latest_activity_at: latestActivity,
      };
    },
    staleTime: 5 * 1000,
    refetchInterval: 5 * 1000,
    refetchOnWindowFocus: false,
    enabled: !!userId,
  });
}

/**
 * Fetch professional skill progress (extracted from courses)
 *
 * @param userId - Professional's user ID
 * @returns React Query result with skill progress data
 */
export function useProfessionalSkillProgress(userId: string) {
  return useQuery<ProfessionalSkill[]>({
    queryKey: ['professional-skill-progress', userId],
    queryFn: async () => {
      // Get enrolled courses with their tags
      const { data: enrollments, error: enrollmentError } = await supabase
          .from('enrollments')
          .select(`
              id,
              progress_percentage,
              status,
              courses (
                  id,
                  title,
                  tags,
                  course_metadata
              )
          `)
          .eq('user_id', userId)
          .in('status', ['active', 'completed'])
          .is('deleted_at', null);

      if (enrollmentError) throw new Error(`Failed to fetch enrollments: ${enrollmentError.message}`);

      // Get real-time aggregates for progress
      const { data: aggregates, error: aggregateError } = await supabase
        .from('real_time_aggregates')
        .select('course_id, current_progress_percentage')
        .eq('user_id', userId);

      if (aggregateError) throw new Error(`Failed to fetch aggregates: ${aggregateError.message}`);

      // Map skills from course tags
      const skillMap = new Map<string, ProfessionalSkill>();

      (enrollments || []).forEach((enrollment: any) => {
        const course = enrollment.courses;
        // Story 9.5: Use 100% if status is completed, even if aggregates are lagging
        const progress = enrollment.status === 'completed'
          ? 100
          : aggregates?.find(a => a.course_id === course.id)?.current_progress_percentage || enrollment.progress_percentage || 0;

        // Extract skills from course tags or course_metadata.skills
        const tags = course.tags || [];
        const metadataSkills = course.course_metadata?.skills || [];
        const combinedSkills = [...tags, ...metadataSkills];
        
        // De-duplicate case-insensitively and trim
        const uniqueSkills = Array.from(new Set(
          combinedSkills.map(s => s.trim().toLowerCase())
        )).map(s => {
          // Find original casing if possible, or title case
          return combinedSkills.find(orig => orig.trim().toLowerCase() === s)?.trim() || 
                 s.charAt(0).toUpperCase() + s.slice(1);
        });

        uniqueSkills.forEach((skill: string) => {
          const key = skill.toLowerCase();
          if (!skillMap.has(key)) {
            skillMap.set(key, {
              skill_name: skill,
              skill_category: course.course_metadata?.category || 'AI Fundamentals',
              proficiency_level: getProficiencyLevel(progress),
              percentage_complete: progress,
              courses_related_count: 1,
            });
          } else {
            const existingSkill = skillMap.get(key)!;
            existingSkill.courses_related_count += 1;
            existingSkill.percentage_complete = Math.max(existingSkill.percentage_complete, progress);
            existingSkill.proficiency_level = getProficiencyLevel(existingSkill.percentage_complete);
          }
        });
      });

      return Array.from(skillMap.values());
    },
    staleTime: 5 * 1000,
    refetchInterval: 5 * 1000,
    enabled: !!userId,
  });
}

/**
 * Fetch professional certificates
 *
 * @param userId - Professional's user ID
 * @returns React Query result with certificate data
 */
export function useProfessionalCertificates(userId: string) {
  return useQuery<ProfessionalCertificate[]>({
    queryKey: ['professional-certificates', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('certificates')
        .select(`
          id,
          course_id,
          completion_date,
          pdf_url,
          certificate_number,
          courses (
            id,
            title
          )
        `)
        .eq('user_id', userId)
        .is('deleted_at', null)
        .order('completion_date', { ascending: false });

      if (error) throw new Error(`Failed to fetch certificates: ${error.message}`);

      return (data || []).map((cert: any) => ({
          certificate_id: cert.id,
          course_title: cert.courses?.title || 'Unknown Course',
          earned_date: cert.completion_date,
          certificate_url: cert.pdf_url,
          certificate_number: cert.certificate_number,
      }));
    },
    staleTime: 5 * 1000,
    refetchInterval: 5 * 1000,
    enabled: !!userId,
  });
}

/**
 * Fetch learning trajectory timeline
 *
 * @param userId - Professional's user ID
 * @returns React Query result with timeline events
 */
export function useProfessionalLearningTrajectory(userId: string) {
  return useQuery<ProfessionalLearningTrajectory[]>({
    queryKey: ['professional-learning-trajectory', userId],
    queryFn: async () => {
      const events: ProfessionalLearningTrajectory[] = [];

      // Get course completions
      const { data: enrollments } = await supabase
        .from('enrollments')
        .select('completion_date, courses(id, title)')
        .eq('user_id', userId)
        .not('completion_date', 'is', null)
        .is('deleted_at', null)
        .order('completion_date', { ascending: false });

      (enrollments || []).forEach((enrollment: any) => {
        if (enrollment.completion_date) {
          events.push({
            event_type: 'course_completion',
            event_date: enrollment.completion_date,
            course_title: enrollment.courses?.title || 'Course',
            description: `Completed "${enrollment.courses?.title || 'Course'}"`,
            milestone_type: 'course_completion',
          });
        }
      });

      // Get certificates
      const { data: certificates } = await supabase
        .from('certificates')
        .select('issued_date, courses(id, title)')
        .eq('user_id', userId)
        .is('deleted_at', null)
        .order('issued_date', { ascending: false });

      (certificates || []).forEach((cert: any) => {
        events.push({
          event_type: 'certificate_earned',
          event_date: (cert as any).issued_date,
          course_title: cert.courses?.title || 'Course',
          description: `Certificate: ${cert.courses?.title || 'Course'}`,
          milestone_type: 'certificate_earned',
        });
      });

      // Get stage advancements
      const { data: progression } = await supabase
        .from('dreyfus_progression_history')
        .select('advanced_at, new_stage')
        .eq('user_id', userId)
        .order('advanced_at', { ascending: false });

      (progression || []).forEach((record: any) => {
        events.push({
          event_type: 'stage_advancement',
          event_date: record.advanced_at,
          course_title: '',
          description: `Advanced to ${record.new_stage} Stage`,
          milestone_type: 'stage_advancement',
        });
      });

      // Sort by date descending
      return events.sort(
        (a, b) => new Date(b.event_date).getTime() - new Date(a.event_date).getTime()
      );
    },
    staleTime: 5 * 1000,
    refetchInterval: 5 * 1000,
    enabled: !!userId,
  });
}

/**
 * Fetch recommended next courses based on professional's progress
 *
 * @param userId - Professional's user ID
 * @returns React Query result with course recommendations
 */
export function useProfessionalRecommendations(userId: string) {
  return useQuery<ProfessionalRecommendation[]>({
    queryKey: ['professional-recommendations', userId],
    queryFn: async () => {
      // Get user's current stage
      const { data: progression } = await supabase
        .from('dreyfus_progression')
        .select('current_stage')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false })
        .limit(1)
        .single();

      // Get user's completed courses
      const { data: completed } = await supabase
        .from('enrollments')
        .select('course_id')
        .eq('user_id', userId)
        .not('completion_date', 'is', null)
        .is('deleted_at', null);

      const completedIds = (completed || []).map(c => c.course_id);

      // Get recommended courses for next stage
      const currentStage = progression?.current_stage || 'Novice';
      const nextDreyfusStage = getNextDreyfusStage(currentStage);

      // Fetch course recommendations
      const { data: completedEnrollments } = await supabase
          .from('enrollments')
          .select('course_id')
          .eq('user_id', userId)
          .is('deleted_at', null);

      const excludedCourseIds = completedEnrollments?.map(e => e.course_id) || [];

      const { data, error } = await supabase
          .from('courses')
          .select('id, title, slug, description, tags, course_metadata, dreyfus_stage, status, created_by')
          .eq('status', 'published')
          .is('deleted_at', null)
          .not('created_by', 'is', null);

      if (error) throw error;

      // Filter by stage (case-insensitive) and exclude enrolled
      let filtered = (data || []).filter(course =>
        course.dreyfus_stage?.toLowerCase() === nextDreyfusStage.toLowerCase() &&
        !excludedCourseIds.includes(course.id)
      );

      // Fallback: If no courses for next stage, show courses for current stage
      if (filtered.length === 0) {
        filtered = (data || []).filter(course =>
          course.dreyfus_stage?.toLowerCase() === currentStage.toLowerCase() &&
          !excludedCourseIds.includes(course.id)
        );
      }

      return filtered
          .slice(0, 3)
          .map((course: any) => ({
              course_id: course.id,
              course_title: course.title,
              course_slug: course.slug,
              course_description: course.description || '',
              recommendation_reason: `Recommended for your ${course.dreyfus_stage} journey`,
              target_dreyfus_stage: course.dreyfus_stage
          }));
    },
    staleTime: 5 * 1000,
    refetchInterval: 5 * 1000,
    enabled: !!userId,
  });
}

/**
 * Helper: Get proficiency level from percentage
 */
function getProficiencyLevel(percentage: number): string {
  if (percentage >= 90) return 'Proficient';
  if (percentage >= 75) return 'Competent';
  if (percentage >= 50) return 'Intermediate';
  if (percentage >= 25) return 'Beginner';
  return 'Novice';
}

/**
 * Helper: Get next Dreyfus stage
 */
function getNextDreyfusStage(currentStage: string): string {
  const stages = ['Novice', 'Beginner', 'Intermediate', 'Competent', 'Proficient', 'Expert'];
  const currentIndex = stages.findIndex(s => s.toLowerCase() === currentStage.toLowerCase());
  return currentIndex !== -1 && currentIndex < stages.length - 1 ? stages[currentIndex + 1] : stages[stages.length - 1];
}

