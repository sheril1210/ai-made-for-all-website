import { supabase } from '@/lib/supabase/client';
import { SupabaseClient } from '@supabase/supabase-js';

export interface ChildActivityItem {
  date: string;
  type: 'course_accessed' | 'module_completed' | 'assessment_taken' | 'certificate_earned';
  title: string;
  detail?: string;
  score?: number;
  passed?: boolean;
}

/**
 * Story 9.3: Get recent activity for a child (last 7 days)
 */
export async function getChildRecentActivity(
  childId: string,
  client: SupabaseClient = supabase
): Promise<{ data: ChildActivityItem[]; error: Error | null }> {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const dateStr = sevenDaysAgo.toISOString();

    // 1. Fetch module progress updates (course access & module completion)
    const { data: progress, error: progressError } = await client
      .from('module_progress')
      .select('status, last_accessed_at, completed_at, courses(title), modules(title)')
      .eq('user_id', childId)
      .or(`last_accessed_at.gte.${dateStr},completed_at.gte.${dateStr}`)
      .order('last_accessed_at', { ascending: false });

    if (progressError) throw progressError;

    // 2. Fetch assessment attempts
    const { data: assessments, error: assessmentError } = await client
      .from('student_assessment_attempts')
      .select('score, passed, submitted_at, assessments(title)')
      .eq('user_id', childId)
      .gte('submitted_at', dateStr)
      .order('submitted_at', { ascending: false });

    if (assessmentError) throw assessmentError;

    // 3. Fetch certificates
    const { data: certificates, error: certError } = await client
      .from('certificates')
      .select('issued_date, courses(title)')
      .eq('user_id', childId)
      .gte('issued_date', dateStr)
      .order('issued_date', { ascending: false });

    if (certError) throw certError;

    // Transform into a unified activity timeline
    const activities: ChildActivityItem[] = [];

    progress?.forEach((p: any) => {
      // Add completion if recent
      if (p.completed_at && new Date(p.completed_at) >= sevenDaysAgo) {
        activities.push({
          date: p.completed_at,
          type: 'module_completed',
          title: p.modules?.title || 'Unknown Module',
          detail: `Course: ${p.courses?.title || 'Unknown'}`
        });
      }
      // Add access if recent (and not just marked as completed)
      if (p.last_accessed_at && (!p.completed_at || p.last_accessed_at !== p.completed_at)) {
        activities.push({
          date: p.last_accessed_at,
          type: 'course_accessed',
          title: p.courses?.title || 'Unknown Course',
          detail: `Module: ${p.modules?.title || 'Unknown'}`
        });
      }
    });

    assessments?.forEach((a: any) => {
      activities.push({
        date: a.submitted_at,
        type: 'assessment_taken',
        title: a.assessments?.title || 'Unknown Assessment',
        score: a.score,
        passed: a.passed
      });
    });

    certificates?.forEach((c: any) => {
      activities.push({
        date: c.issued_date,
        type: 'certificate_earned',
        title: c.courses?.title || 'Unknown Course'
      });
    });

    // Sort by date descending
    activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return { data: activities, error: null };
  } catch (err) {
    console.error('Error fetching child recent activity:', err);
    return { data: [], error: err instanceof Error ? err : new Error('Unknown error') };
  }
}

export interface ModuleStepProgress {
  id: string;
  title: string;
  status: 'locked' | 'not_started' | 'in_progress' | 'completed';
  completedAt?: string;
  sequence: number;
}

/**
 * Story 9.3: Get module-level progress for a child in a specific course
 */
export async function getChildCourseModules(
  childId: string,
  courseId: string,
  client: SupabaseClient = supabase
): Promise<{ data: ModuleStepProgress[]; error: Error | null }> {
  try {
    // 1. Fetch all published modules for the course
    const { data: modules, error: moduleError } = await client
      .from('modules')
      .select('id, title, sequence')
      .eq('course_id', courseId)
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('sequence', { ascending: true });

    if (moduleError) throw moduleError;

    // 2. Fetch student progress for these modules
    const { data: progress, error: progressError } = await client
      .from('module_progress')
      .select('module_id, status, completed_at')
      .eq('user_id', childId)
      .eq('course_id', courseId)
      .is('deleted_at', null);

    if (progressError) throw progressError;

    // Map progress to modules
    const progressMap = new Map(progress?.map(p => [p.module_id, p]));

    let foundCurrent = false;

    const moduleProgress: ModuleStepProgress[] = modules.map((m, index) => {
      const p = progressMap.get(m.id);
      let status: ModuleStepProgress['status'] = 'locked';

      if (p) {
        if (p.status === 'completed') status = 'completed';
        else if (p.status === 'in_progress') {
          status = 'in_progress';
          foundCurrent = true;
        } else {
          status = 'not_started';
          foundCurrent = true;
        }
      } else if (!foundCurrent && (index === 0 || progressMap.get(modules[index - 1].id)?.status === 'completed')) {
        // First module or previous completed
        status = 'not_started';
        foundCurrent = true;
      }

      return {
        id: m.id,
        title: m.title,
        status,
        completedAt: p?.completed_at,
        sequence: m.sequence
      };
    });

    return { data: moduleProgress, error: null };
  } catch (err) {
    console.error('Error fetching child course modules:', err);
    return { data: [], error: err instanceof Error ? err : new Error('Unknown error') };
  }
}
