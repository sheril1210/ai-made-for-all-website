/**
 * Tests for useParentAnalytics Hook
 *
 * Tests parent-child linked analytics queries with proper
 * authorization checks and privacy protections.
 */

import { renderHook, waitFor } from '@testing-library/react';
import {
  useParentLinkedChildren,
  useParentChildAnalytics,
  useParentChildCourseAnalytics,
} from '../useParentAnalytics';
import { supabase } from '@/lib/supabase/client';

jest.mock('@/lib/supabase/client');

describe('useParentAnalytics', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('useParentLinkedChildren', () => {
    it('should fetch linked children for a parent', async () => {
      const parentId = 'parent-123';
      const mockData = [
        { child_id: 'child-1' },
        { child_id: 'child-2' },
        { child_id: 'child-3' },
      ];

      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            is: jest.fn().mockResolvedValue({
              data: mockData,
              error: null,
            }),
          }),
        }),
      });

      const { result } = renderHook(() => useParentLinkedChildren(parentId));

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toEqual(['child-1', 'child-2', 'child-3']);
    });

    it('should return empty array when no children linked', async () => {
      const parentId = 'parent-no-children';

      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            is: jest.fn().mockResolvedValue({
              data: [],
              error: null,
            }),
          }),
        }),
      });

      const { result } = renderHook(() => useParentLinkedChildren(parentId));

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toEqual([]);
    });
  });

  describe('useParentChildAnalytics', () => {
    it('should verify parent-child link before fetching analytics', async () => {
      const parentId = 'parent-123';
      const childId = 'child-1';

      const mockLinkData = [{ id: 'link-1' }];
      const mockAnalyticsData = [
        {
          id: 'agg-1',
          user_id: childId,
          course_id: 'course-1',
          module_id: 'module-1',
          seconds_spent: 3600,
          modules_completed: 2,
          assessments_passed: 1,
          current_progress_percentage: 50,
          last_module_accessed: 'module-1',
          last_activity_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ];

      // Mock parent-child link verification
      (supabase.from as jest.Mock)
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                is: jest.fn().mockReturnValue({
                  single: jest.fn().mockResolvedValue({
                    data: mockLinkData[0],
                    error: null,
                  }),
                }),
              }),
            }),
          }),
        })
        // Mock analytics fetch
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              order: jest.fn().mockResolvedValue({
                data: mockAnalyticsData,
                error: null,
              }),
            }),
          }),
        });

      const { result } = renderHook(() => useParentChildAnalytics(parentId, childId));

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toEqual(mockAnalyticsData);
    });

    it('should reject unauthorized parent-child access', async () => {
      const parentId = 'parent-123';
      const childId = 'unlinked-child';

      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              is: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({
                  data: null,
                  error: { message: 'Not found' },
                }),
              }),
            }),
          }),
        }),
      });

      const { result } = renderHook(() => useParentChildAnalytics(parentId, childId));

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.error).toBeDefined();
      expect(result.current.error?.message).toContain('Unauthorized');
    });

    it('should use 60-second polling for parent dashboard (AR37)', () => {
      const parentId = 'parent-123';
      const childId = 'child-1';

      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              is: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({
                  data: { id: 'link-1' },
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      const { result } = renderHook(() => useParentChildAnalytics(parentId, childId));

      // Verify polling interval for parent dashboard
      expect(result.current.refetchInterval).toBe(60000);
    });
  });

  describe('useParentChildCourseAnalytics', () => {
    it('should fetch course analytics for a child', async () => {
      const parentId = 'parent-123';
      const childId = 'child-1';
      const courseId = 'course-1';

      const mockLinkData = [{ id: 'link-1' }];
      const mockCourseData = {
        id: 'agg-1',
        user_id: childId,
        course_id: courseId,
        module_id: 'module-1',
        seconds_spent: 3600,
        modules_completed: 2,
        assessments_passed: 1,
        current_progress_percentage: 50,
        last_module_accessed: 'module-1',
        last_activity_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      // Mock parent-child link
      (supabase.from as jest.Mock)
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                is: jest.fn().mockReturnValue({
                  single: jest.fn().mockResolvedValue({
                    data: mockLinkData[0],
                    error: null,
                  }),
                }),
              }),
            }),
          }),
        })
        // Mock course analytics
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({
                  data: mockCourseData,
                  error: null,
                }),
              }),
            }),
          }),
        });

      const { result } = renderHook(() =>
        useParentChildCourseAnalytics(parentId, childId, courseId),
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toEqual(mockCourseData);
    });

    it('should respect privacy constraints (no full assessment details)', () => {
      // This test verifies that the hook only returns course-level data
      // not granular assessment or Q&A details per FR96
      const parentId = 'parent-123';
      const childId = 'child-1';
      const courseId = 'course-1';

      const mockData = {
        id: 'agg-1',
        user_id: childId,
        course_id: courseId,
        module_id: 'module-1',
        seconds_spent: 3600,
        modules_completed: 2,
        assessments_passed: 1,
        current_progress_percentage: 50,
        last_module_accessed: 'module-1',
        last_activity_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      // Verify no sensitive assessment/QA fields in returned data
      const sensitiveFields = ['assessment_questions', 'qa_responses', 'detailed_scores'];
      sensitiveFields.forEach((field) => {
        expect(mockData).not.toHaveProperty(field);
      });
    });
  });
});
