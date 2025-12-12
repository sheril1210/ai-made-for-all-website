/**
 * Parent Analytics Hook (Layer 1: Real-Time Aggregates for Children)
 *
 * Data Source: real_time_aggregates (trigger-based updates)
 * Polling Frequency: 60 seconds (AR37: Parent dashboard)
 * Target Latency: Parent views updated every 60 seconds
 *
 * Use Cases:
 * - Parent child progress dashboard
 * - Child activity summaries
 * - Parent-child guidance tips
 *
 * Privacy Note:
 * - Parents only see children linked to their account
 * - No Q&A content details (FR96)
 * - No full assessment questions (FR96)
 * - Only activity counts and scores shown (FR96)
 *
 * @see docs/architecture/analytics/realtime-architecture.md
 * @see docs/architecture/enforcement/analytics-hook-enforcement.md
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';

export interface ChildAnalytics {
  id: string;
  user_id: string;
  course_id: string;
  module_id: string | null;
  seconds_spent: number;
  modules_completed: number;
  assessments_passed: number;
  current_progress_percentage: number;
  last_module_accessed: string | null;
  last_activity_at: string;
  created_at: string;
  updated_at: string;
}

/**
 * Fetch all children linked to parent account
 *
 * @param parentId - Parent's user ID
 * @returns React Query result with linked children IDs
 */
export function useParentLinkedChildren(parentId: string) {
  return useQuery<string[]>({
    queryKey: ['parent-linked-children', parentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('parent_child_links')
        .select('child_id')
        .eq('parent_id', parentId)
        .is('deleted_at', null);

      if (error) throw new Error(`Failed to fetch linked children: ${error.message}`);
      return data?.map((link) => link.child_id) || [];
    },
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
  });
}

/**
 * Fetch analytics for a specific child (parent view)
 *
 * @param parentId - Parent's user ID (for authorization)
 * @param childId - Child's user ID
 * @returns React Query result with child's course analytics
 */
export function useParentChildAnalytics(parentId: string, childId: string) {
  return useQuery<ChildAnalytics[]>({
    queryKey: ['parent-child-analytics', parentId, childId],
    queryFn: async () => {
      // Verify parent-child link exists (RLS will enforce this too)
      const { data: linkData, error: linkError } = await supabase
        .from('parent_child_links')
        .select('id')
        .eq('parent_id', parentId)
        .eq('child_id', childId)
        .is('deleted_at', null)
        .single();

      if (linkError || !linkData) {
        throw new Error('Unauthorized: Child not linked to parent account');
      }

      // Fetch child's analytics (real-time layer)
      const { data, error } = await supabase
        .from('real_time_aggregates')
        .select('*')
        .eq('user_id', childId)
        .order('last_activity_at', { ascending: false });

      if (error) throw new Error(`Failed to fetch child analytics: ${error.message}`);
      return data || [];
    },
    staleTime: 60 * 1000,      // 60 seconds
    refetchInterval: 60 * 1000, // Poll every 60 seconds
  });
}

/**
 * Fetch single course analytics for a child (parent view)
 *
 * @param parentId - Parent's user ID (for authorization)
 * @param childId - Child's user ID
 * @param courseId - Course ID
 * @returns React Query result with course-specific analytics
 */
export function useParentChildCourseAnalytics(
  parentId: string,
  childId: string,
  courseId: string,
) {
  return useQuery<ChildAnalytics>({
    queryKey: ['parent-child-course-analytics', parentId, childId, courseId],
    queryFn: async () => {
      // Verify parent-child link exists
      const { data: linkData, error: linkError } = await supabase
        .from('parent_child_links')
        .select('id')
        .eq('parent_id', parentId)
        .eq('child_id', childId)
        .is('deleted_at', null)
        .single();

      if (linkError || !linkData) {
        throw new Error('Unauthorized: Child not linked to parent account');
      }

      // Fetch child's course analytics
      const { data, error } = await supabase
        .from('real_time_aggregates')
        .select('*')
        .eq('user_id', childId)
        .eq('course_id', courseId)
        .single();

      if (error) throw new Error(`Failed to fetch course analytics: ${error.message}`);
      return data;
    },
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
  });
}
