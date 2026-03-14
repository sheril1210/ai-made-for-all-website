import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export interface ModerationAnalytics {
  pendingApproval: {
    questions: number;
    replies: number;
    total: number;
  };
  flaggedContent: {
    total: number;
    resolved: number;
    pending: number;
    count: number;
    falseFlagRate: number;
    topFlagged: Array<{
      flaggable_type: string;
      flaggable_id: string;
      reason: string;
      count: number;
    }>;
  };
  contentStats: {
    totalQuestions: number;
    totalReplies: number;
    approvalRate: number;
    rejectionRate: number;
    rejectionReasons: Array<{ label: string; count: number }>;
    avgReviewTimeHours: string;
  };
}

export interface ModeratorPerformance {
  id: string;
  name: string;
  itemsReviewed: number;
  approvalRate: number;
  avgReviewTimeHours: string;
  role: string;
}

export function useModerationAnalytics() {
  return useQuery<ModerationAnalytics>({
    queryKey: ['admin-moderation-analytics'],
    queryFn: async () => {
      const response = await fetch('/api/qa/moderation?type=analytics');
      if (!response.ok) throw new Error('Failed to fetch moderation analytics');
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useModeratorPerformance() {
  return useQuery<ModeratorPerformance[]>({
    queryKey: ['admin-moderator-performance'],
    queryFn: async () => {
      const response = await fetch('/api/qa/moderation?type=performance');
      if (!response.ok) throw new Error('Failed to fetch moderator performance');
      const result = await response.json();
      return result.data || [];
    },
  });
}

export function useModerationLogs(page: number = 1, filters: any = {}) {
  return useQuery({
    queryKey: ['admin-moderation-logs', page, filters],
    queryFn: async () => {
      const params = new URLSearchParams({ type: 'log', page: page.toString(), ...filters });
      const response = await fetch(`/api/qa/moderation?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch moderation logs');
      return response.json();
    },
  });
}

export function useModerationActions() {
  const queryClient = useQueryClient();

  const overrideMutation = useMutation({
    mutationFn: async (data: { contentType: string; contentId: string; status: string; reason: string }) => {
      const response = await fetch('/api/qa/moderation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'override', ...data }),
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to override decision');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-moderation-logs'] });
      queryClient.invalidateQueries({ queryKey: ['admin-moderation-analytics'] });
      toast.success('Success', { description: 'Moderation decision overridden successfully' });
    },
    onError: (error: Error) => {
      toast.error('Error', { description: error.message });
    },
  });

  const roleMutation = useMutation({
    mutationFn: async (data: { action: 'assign_moderator' | 'remove_moderator'; userId: string }) => {
      const response = await fetch('/api/qa/moderation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Action failed');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-moderator-performance'] });
      toast.success('Success', { description: 'Role updated successfully' });
    },
    onError: (error: Error) => {
      toast.error('Error', { description: error.message });
    },
  });

  return {
    overrideDecision: overrideMutation.mutateAsync,
    updateRole: roleMutation.mutateAsync,
    isOverriding: overrideMutation.isPending,
    isUpdatingRole: roleMutation.isPending,
  };
}
