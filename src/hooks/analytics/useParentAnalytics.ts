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
  courses?: {
    title: string;
  };
}

/**
 * Fetch a comprehensive summary for a child (parent view)
 * 
 * Includes:
 * - Real-time course aggregates (with titles)
 * - Dreyfus progression state
 * - Earned certificates
 *
 * @param parentId - Parent's user ID
 * @param childId - Child's user ID
 */
export function useParentChildSummary(parentId: string, childId: string) {
  return useQuery({
    queryKey: ['parent-child-summary', parentId, childId],
    queryFn: async () => {
      // 1. Verify parent-child link exists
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

      // 2. Fetch child's real-time course analytics (with titles)
      const { data: aggregates, error: aggError } = await supabase
        .from('real_time_aggregates')
        .select('*, courses(title)')
        .eq('user_id', childId)
        .order('last_activity_at', { ascending: false });

      if (aggError) throw new Error(`Failed to fetch aggregates: ${aggError.message}`);

      // 3. Fetch child's Dreyfus progression
      const { data: progression, error: progError } = await supabase
        .from('dreyfus_progression')
        .select('*')
        .eq('user_id', childId)
        .single();

      // We don't throw if progression is missing (might be a new user)
      if (progError && progError.code !== 'PGRST116') {
        console.error('Error fetching progression:', progError);
      }

      // 4. Fetch child's certificates
      const { data: certificates, error: certError } = await supabase
        .from('certificates')
        .select('*')
        .eq('user_id', childId)
        .is('deleted_at', null)
        .order('issued_date', { ascending: false });

      if (certError) throw new Error(`Failed to fetch certificates: ${certError.message}`);

      // 5. Fetch child's profile name
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', childId)
        .single();

      return {
        aggregates: aggregates || [],
        progression: progression || null,
        certificates: certificates || [],
        childName: profile?.full_name || 'Student'
      };
    },
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
    enabled: !!parentId && !!childId,
  });
}

export interface LinkedChildSummary {
  id: string;
  name: string;
}

/**
 * Fetch all children linked to parent account
 *
 * @param parentId - Parent's user ID
 * @returns React Query result with linked children data
 */
export function useParentLinkedChildren(parentId: string) {
  return useQuery<LinkedChildSummary[]>({
    queryKey: ['parent-linked-children', parentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('parent_child_links')
        .select('child_id, profiles:child_id(full_name)')
        .eq('parent_id', parentId)
        .is('deleted_at', null);

      if (error) throw new Error(`Failed to fetch linked children: ${error.message}`);

      return (data || []).map((link: any) => ({
        id: link.child_id,
        name: link.profiles?.full_name || `Child (${link.child_id.slice(0, 8)})`
      }));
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
