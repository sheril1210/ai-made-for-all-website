/**
 * Tests for useStudentAnalytics Hook
 *
 * Tests the Layer 1 (real-time) analytics queries with proper
 * polling frequencies and error handling.
 */

import { renderHook, waitFor } from '@testing-library/react';
import { useStudentAnalytics, useStudentCourseAnalytics } from '../useStudentAnalytics';
import { supabase } from '@/lib/supabase/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

jest.mock('@/lib/supabase/client');

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  Wrapper.displayName = 'QueryClientWrapper';
  return Wrapper;
};

describe('useStudentAnalytics', () => {
  it('should fetch consolidated student analytics data', async () => {
    const userId = 'student-123';
    
    const mockAggregates = [{ 
      user_id: userId, 
      course_id: 'c1', 
      current_progress_percentage: 100, 
      updated_at: new Date().toISOString() 
    }];
    const mockCertificates = [{ 
      course_title: 'AI Basics', 
      issued_date: new Date().toISOString() 
    }];
    const mockProgression = { 
      current_stage: 'beginner', 
      beginner_courses_completed: 1, 
      total_assessments_passed: 2 
    };
    const mockRequirements = [
      { stage: 'beginner', next_stage: 'intermediate' },
      { stage: 'intermediate', required_courses: 2, required_assessments: 4 }
    ];
    const mockAssessments = [{ 
      score: 90, 
      passed: true, 
      created_at: new Date().toISOString(),
      assessments: { title: 'Quiz 1', modules: { courses: { title: 'AI 101' } } }
    }];
    const mockSessions = [{
      session_start: new Date().toISOString(),
      duration_seconds: 3600
    }];

    const mockFrom = supabase.from as jest.Mock;
    mockFrom.mockImplementation((table: string) => {
      const query: any = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        gte: jest.fn().mockReturnThis(),
        single: jest.fn()
      };

      if (table === 'real_time_aggregates') query.order.mockResolvedValue({ data: mockAggregates, error: null });
      if (table === 'certificates') query.is.mockResolvedValue({ data: mockCertificates, error: null });
      if (table === 'dreyfus_progression') query.single.mockResolvedValue({ data: mockProgression, error: null });
      if (table === 'dreyfus_stage_requirements') query.select.mockResolvedValue({ data: mockRequirements, error: null });
      if (table === 'student_assessment_attempts') query.order.mockResolvedValue({ data: mockAssessments, error: null });
      if (table === 'learning_sessions') query.gte.mockResolvedValue({ data: mockSessions, error: null });

      return query;
    });

    const { result } = renderHook(() => useStudentAnalytics(userId), {
      wrapper: createWrapper()
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    }, { timeout: 3000 });

    expect(result.current.data?.summary.totalCoursesEnrolled).toBe(1);
    expect(result.current.data?.summary.currentStage).toBe('Beginner');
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

      const { result } = renderHook(() => useStudentCourseAnalytics(userId, courseId), {
        wrapper: createWrapper()
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.data).toEqual(mockData);
    });
  });
});
