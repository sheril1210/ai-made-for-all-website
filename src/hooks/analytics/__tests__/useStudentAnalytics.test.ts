/**
 * Tests for useStudentAnalytics Hook
 *
 * Tests the Layer 1 (real-time) analytics queries with proper
 * polling frequencies and error handling.
 */

import { renderHook, waitFor } from '@testing-library/react';
import { useStudentAnalytics, useStudentCourseAnalytics } from '../useStudentAnalytics';
import { supabase } from '@/lib/supabase/client';

jest.mock('@/lib/supabase/client');

describe('useStudentAnalytics', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('useStudentAnalytics', () => {
    it('should fetch student analytics from real_time_aggregates', async () => {
      const userId = 'student-123';
      const mockData = [
        {
          id: 'agg-1',
          user_id: userId,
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

      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: mockData,
              error: null,
            }),
          }),
        }),
      });

      const { result } = renderHook(() => useStudentAnalytics(userId));

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toEqual(mockData);
    });

    it('should handle errors gracefully', async () => {
      const userId = 'student-123';
      const errorMessage = 'Failed to fetch analytics';

      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: null,
              error: { message: errorMessage },
            }),
          }),
        }),
      });

      const { result } = renderHook(() => useStudentAnalytics(userId));

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.error).toBeDefined();
    });

    it('should use 15-second polling interval for UXR32 compliance', () => {
      const userId = 'student-123';

      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: [],
              error: null,
            }),
          }),
        }),
      });

      const { result } = renderHook(() => useStudentAnalytics(userId));

      // Verify query config has correct polling settings
      expect(result.current.refetchInterval).toBe(15000);
    });

    it('should return empty array when no analytics exist', async () => {
      const userId = 'new-student';

      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: [],
              error: null,
            }),
          }),
        }),
      });

      const { result } = renderHook(() => useStudentAnalytics(userId));

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toEqual([]);
    });
  });

  describe('useStudentCourseAnalytics', () => {
    it('should fetch single course analytics', async () => {
      const userId = 'student-123';
      const courseId = 'course-1';
      const mockData = {
        id: 'agg-1',
        user_id: userId,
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

      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn()
            .mockReturnValueOnce({
              eq: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({
                  data: mockData,
                  error: null,
                }),
              }),
            }),
        }),
      });

      const { result } = renderHook(() => useStudentCourseAnalytics(userId, courseId));

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toEqual(mockData);
    });

    it('should use 15-second polling for course analytics', () => {
      const userId = 'student-123';
      const courseId = 'course-1';

      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn()
            .mockReturnValueOnce({
              eq: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({
                  data: null,
                  error: null,
                }),
              }),
            }),
        }),
      });

      const { result } = renderHook(() => useStudentCourseAnalytics(userId, courseId));

      // Verify polling interval
      expect(result.current.refetchInterval).toBe(15000);
    });
  });
});
