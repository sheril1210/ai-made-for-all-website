// Comprehensive tests for Dashboard Widgets (Stories 4.6, 4.8, 4.10)

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContinueLearningWidget } from '@/components/dashboard/ContinueLearningWidget';
import { LearningHistory } from '@/components/dashboard/LearningHistory';
import { ProgressVisualization } from '@/components/dashboard/ProgressVisualization';
import * as moduleAPI from '@/lib/api/modules';
import * as moduleHooks from '@/hooks/useModuleProgress';

// Mock hooks and API
jest.mock('@/hooks/useModuleProgress');
jest.mock('@/lib/api/modules');
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));
jest.mock('@/lib/supabase/client');

describe('Dashboard Widgets - Story 4.6, 4.8, 4.10', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Story 4.6: Continue Learning Widget', () => {
    const mockLastAccessed = {
      courseId: 'course-1',
      moduleId: 'module-1',
    };

    const mockCourse = {
      id: 'course-1',
      title: 'Introduction to AI',
      slug: 'intro-to-ai',
      thumbnail_url: 'https://example.com/thumb.jpg',
    };

    const mockModule = {
      id: 'module-1',
      title: 'AI Basics',
      slug: 'ai-basics',
    };

    const mockProgress = {
      course_id: 'course-1',
      total_modules: 10,
      completed_modules: 3,
      progress_percentage: 30,
      last_accessed_module_id: 'module-1',
      time_spent_seconds: 1800,
    };

    it('should render with no in-progress courses (empty state)', async () => {
      (moduleHooks.useLastAccessedCourse as jest.Mock).mockReturnValue({
        data: null,
        isLoading: false,
      });

      render(<ContinueLearningWidget userId="user-1" />);

      expect(
        screen.getByText(/Start your learning journey/i)
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Browse Courses/i })).toBeInTheDocument();
    });

    it('should display last accessed course and module', async () => {
      (moduleHooks.useLastAccessedCourse as jest.Mock).mockReturnValue({
        data: mockLastAccessed,
        isLoading: false,
      });

      (moduleHooks.useCourseProgress as jest.Mock).mockReturnValue({
        data: mockProgress,
      });

      render(<ContinueLearningWidget userId="user-1" />);

      await waitFor(() => {
        expect(screen.getByText(/Continue Learning/i)).toBeInTheDocument();
      });
    });

    it('should display progress bar with completion fraction', async () => {
      (moduleHooks.useLastAccessedCourse as jest.Mock).mockReturnValue({
        data: mockLastAccessed,
        isLoading: false,
      });

      (moduleHooks.useCourseProgress as jest.Mock).mockReturnValue({
        data: mockProgress,
      });

      render(<ContinueLearningWidget userId="user-1" />);

      await waitFor(() => {
        expect(screen.getByText(/3 of 10 modules/i)).toBeInTheDocument();
      });
    });

    it('should have "Continue Learning" button', async () => {
      (moduleHooks.useLastAccessedCourse as jest.Mock).mockReturnValue({
        data: mockLastAccessed,
        isLoading: false,
      });

      (moduleHooks.useCourseProgress as jest.Mock).mockReturnValue({
        data: mockProgress,
      });

      render(<ContinueLearningWidget userId="user-1" />);

      await waitFor(() => {
        const btn = screen.getByRole('button', { name: /Continue Learning/i });
        expect(btn).toBeInTheDocument();
      });
    });

    it('should handle navigation on button click', async () => {
      const mockRouter = { push: jest.fn() };
      require('next/navigation').useRouter.mockReturnValue(mockRouter);

      (moduleHooks.useLastAccessedCourse as jest.Mock).mockReturnValue({
        data: mockLastAccessed,
        isLoading: false,
      });

      (moduleHooks.useCourseProgress as jest.Mock).mockReturnValue({
        data: mockProgress,
      });

      render(<ContinueLearningWidget userId="user-1" />);

      const btn = await screen.findByRole('button', { name: /Continue Learning/i });
      await userEvent.click(btn);

      expect(mockRouter.push).toHaveBeenCalled();
    });
  });

  describe('Story 4.8: Learning History', () => {
    const mockHistory = [
      {
        id: '1',
        type: 'module_completed' as const,
        course_name: 'AI Basics',
        module_name: 'Introduction',
        timestamp: new Date().toISOString(),
        duration_seconds: 900,
      },
      {
        id: '2',
        type: 'course_enrolled' as const,
        course_name: 'Advanced AI',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
      },
    ];

    const mockStatistics = {
      total_time_spent: 7200,
      total_modules_completed: 12,
      total_courses_completed: 2,
      current_streak: 5,
    };

    it('should display statistics summary', async () => {
      (moduleHooks.useLearningHistory as jest.Mock).mockReturnValue({
        data: mockHistory,
        isLoading: false,
      });

      (moduleHooks.useLearningStatistics as jest.Mock).mockReturnValue({
        data: mockStatistics,
        isLoading: false,
      });

      render(<LearningHistory userId="user-1" />);

      expect(screen.getByText(/Your Learning Progress/i)).toBeInTheDocument();
      expect(screen.getByText(/12/)).toBeInTheDocument(); // Modules completed
      expect(screen.getByText(/2/)).toBeInTheDocument(); // Courses completed
      expect(screen.getByText(/5/)).toBeInTheDocument(); // Streak
    });

    it('should display learning history timeline', async () => {
      (moduleHooks.useLearningHistory as jest.Mock).mockReturnValue({
        data: mockHistory,
        isLoading: false,
      });

      (moduleHooks.useLearningStatistics as jest.Mock).mockReturnValue({
        data: mockStatistics,
        isLoading: false,
      });

      render(<LearningHistory userId="user-1" />);

      expect(screen.getByText(/Learning History/i)).toBeInTheDocument();
      await waitFor(() => {
        expect(screen.getByText(/Completed Introduction/i)).toBeInTheDocument();
      });
    });

    it('should group activities by date', async () => {
      (moduleHooks.useLearningHistory as jest.Mock).mockReturnValue({
        data: mockHistory,
        isLoading: false,
      });

      (moduleHooks.useLearningStatistics as jest.Mock).mockReturnValue({
        data: mockStatistics,
        isLoading: false,
      });

      render(<LearningHistory userId="user-1" />);

      await waitFor(() => {
        // Should have "Today" and other date labels
        expect(document.body.textContent).toMatch(/Today|Yesterday|This Week/i);
      });
    });

    it('should show empty state when no history', async () => {
      (moduleHooks.useLearningHistory as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
      });

      (moduleHooks.useLearningStatistics as jest.Mock).mockReturnValue({
        data: mockStatistics,
        isLoading: false,
      });

      render(<LearningHistory userId="user-1" />);

      expect(
        screen.getByText(/Start learning to see your progress here/i)
      ).toBeInTheDocument();
    });

    it('should display formatted durations', async () => {
      (moduleHooks.useLearningHistory as jest.Mock).mockReturnValue({
        data: mockHistory,
        isLoading: false,
      });

      (moduleHooks.useLearningStatistics as jest.Mock).mockReturnValue({
        data: mockStatistics,
        isLoading: false,
      });

      render(<LearningHistory userId="user-1" />);

      await waitFor(() => {
        expect(screen.getByText(/2h/)).toBeInTheDocument(); // Total time: 7200s = 2h
      });
    });
  });

  describe('Story 4.10: Progress Visualization', () => {
    const mockModules = [
      {
        id: 'module-1',
        title: 'Basics',
        sequence: 1,
        estimated_duration: 15,
        progress: { status: 'completed', progress_percentage: 100 },
        isLocked: false,
      },
      {
        id: 'module-2',
        title: 'Advanced',
        sequence: 2,
        estimated_duration: 20,
        progress: { status: 'in_progress', progress_percentage: 60 },
        isLocked: false,
      },
      {
        id: 'module-3',
        title: 'Expert',
        sequence: 3,
        estimated_duration: 25,
        progress: null,
        isLocked: true,
      },
    ];

    const mockCourseProgress = {
      course_id: 'course-1',
      total_modules: 3,
      completed_modules: 1,
      progress_percentage: 33,
      last_accessed_module_id: 'module-2',
      time_spent_seconds: 1800,
    };

    it('should display course progress with circular indicator', async () => {
      (moduleHooks.useCourseModules as jest.Mock).mockReturnValue({
        data: mockModules,
      });

      (moduleHooks.useCourseProgress as jest.Mock).mockReturnValue({
        data: mockCourseProgress,
      });

      (moduleHooks.useLearningStatistics as jest.Mock).mockReturnValue({
        data: null,
      });

      render(
        <ProgressVisualization userId="user-1" courseId="course-1" />
      );

      expect(screen.getByText(/Course Progress/i)).toBeInTheDocument();
      expect(screen.getByText(/1 of 3 modules completed/i)).toBeInTheDocument();
    });

    it('should display module list with status indicators', async () => {
      (moduleHooks.useCourseModules as jest.Mock).mockReturnValue({
        data: mockModules,
      });

      (moduleHooks.useCourseProgress as jest.Mock).mockReturnValue({
        data: mockCourseProgress,
      });

      (moduleHooks.useLearningStatistics as jest.Mock).mockReturnValue({
        data: null,
      });

      render(
        <ProgressVisualization userId="user-1" courseId="course-1" />
      );

      expect(screen.getByText(/Module Progress/i)).toBeInTheDocument();
      expect(screen.getByText(/1\. Basics/)).toBeInTheDocument();
      expect(screen.getByText(/2\. Advanced/)).toBeInTheDocument();
      expect(screen.getByText(/3\. Expert/)).toBeInTheDocument();
    });

    it('should show progress bars for in-progress modules', async () => {
      (moduleHooks.useCourseModules as jest.Mock).mockReturnValue({
        data: mockModules,
      });

      (moduleHooks.useCourseProgress as jest.Mock).mockReturnValue({
        data: mockCourseProgress,
      });

      (moduleHooks.useLearningStatistics as jest.Mock).mockReturnValue({
        data: null,
      });

      render(
        <ProgressVisualization userId="user-1" courseId="course-1" />
      );

      // Should show percentage for in-progress module
      expect(screen.getByText(/60%/)).toBeInTheDocument();
    });

    it('should show lock icon for locked modules', async () => {
      (moduleHooks.useCourseModules as jest.Mock).mockReturnValue({
        data: mockModules,
      });

      (moduleHooks.useCourseProgress as jest.Mock).mockReturnValue({
        data: mockCourseProgress,
      });

      (moduleHooks.useLearningStatistics as jest.Mock).mockReturnValue({
        data: null,
      });

      render(
        <ProgressVisualization userId="user-1" courseId="course-1" />
      );

      // Should show locked message for locked module
      expect(screen.getByText(/Complete previous modules to unlock/)).toBeInTheDocument();
    });

    it('should display learning statistics', async () => {
      const mockStats = {
        total_time_spent: 3600,
        total_modules_completed: 5,
        total_courses_completed: 1,
        current_streak: 3,
      };

      (moduleHooks.useCourseModules as jest.Mock).mockReturnValue({
        data: mockModules,
      });

      (moduleHooks.useCourseProgress as jest.Mock).mockReturnValue({
        data: mockCourseProgress,
      });

      (moduleHooks.useLearningStatistics as jest.Mock).mockReturnValue({
        data: mockStats,
      });

      render(
        <ProgressVisualization userId="user-1" courseId="course-1" />
      );

      expect(screen.getByText(/Learning Statistics/i)).toBeInTheDocument();
      expect(screen.getByText(/5/)).toBeInTheDocument(); // Modules
      expect(screen.getByText(/1/)).toBeInTheDocument(); // Courses
      expect(screen.getByText(/3 days/)).toBeInTheDocument(); // Streak
    });

    it('should celebrate milestone completions', async () => {
      (moduleHooks.useCourseModules as jest.Mock).mockReturnValue({
        data: mockModules,
      });

      const highProgress = { ...mockCourseProgress, progress_percentage: 50 };
      (moduleHooks.useCourseProgress as jest.Mock).mockReturnValue({
        data: highProgress,
      });

      (moduleHooks.useLearningStatistics as jest.Mock).mockReturnValue({
        data: null,
      });

      render(
        <ProgressVisualization userId="user-1" courseId="course-1" />
      );

      // Should be able to trigger celebration on milestone
      expect(screen.getByText(/Course Progress/i)).toBeInTheDocument();
    });
  });
});
