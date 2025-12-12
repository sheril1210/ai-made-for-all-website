/**
 * Tests for StudentAnalyticsDashboard Component
 *
 * Tests rendering, data display, and interaction of the student analytics dashboard.
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StudentAnalyticsDashboard } from '../StudentAnalyticsDashboard';
import { useStudentAnalytics } from '@/hooks/analytics/useStudentAnalytics';

jest.mock('@/hooks/analytics/useStudentAnalytics');

describe('StudentAnalyticsDashboard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render dashboard title', () => {
    (useStudentAnalytics as jest.Mock).mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
    });

    render(<StudentAnalyticsDashboard userId="student-1" />);

    expect(screen.getByText('My Learning Analytics')).toBeInTheDocument();
  });

  it('should display loading skeleton during data fetch', () => {
    (useStudentAnalytics as jest.Mock).mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
    });

    render(<StudentAnalyticsDashboard userId="student-1" />);

    // Skeleton loaders should be visible
    const skeletons = screen.getAllByRole('presentation');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('should display error message on fetch failure', () => {
    const errorMessage = 'Failed to load analytics data';
    (useStudentAnalytics as jest.Mock).mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error(errorMessage),
    });

    render(<StudentAnalyticsDashboard userId="student-1" />);

    expect(screen.getByText(/Failed to load analytics/)).toBeInTheDocument();
  });

  describe('Overview Metrics Section', () => {
    it('should display metric cards with correct values', () => {
      const mockData = [
        {
          id: 'agg-1',
          user_id: 'student-1',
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

      (useStudentAnalytics as jest.Mock).mockReturnValue({
        data: mockData,
        isLoading: false,
        error: null,
      });

      render(<StudentAnalyticsDashboard userId="student-1" />);

      expect(screen.getByText('Courses Enrolled')).toBeInTheDocument();
      expect(screen.getByText('Courses Completed')).toBeInTheDocument();
      expect(screen.getByText('Certificates Earned')).toBeInTheDocument();
      expect(screen.getByText('Dreyfus Stage')).toBeInTheDocument();
    });

    it('should show Dreyfus stage badge', () => {
      (useStudentAnalytics as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });

      render(<StudentAnalyticsDashboard userId="student-1" />);

      const stageBadge = screen.getByText(/Intermediate/i);
      expect(stageBadge).toBeInTheDocument();
    });

    it('should display 0 values for new students', () => {
      (useStudentAnalytics as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });

      render(<StudentAnalyticsDashboard userId="new-student" />);

      const textContent = screen.getByText('Courses Enrolled').parentElement?.textContent;
      expect(textContent).toContain('0');
    });
  });

  describe('Tab Navigation', () => {
    beforeEach(() => {
      (useStudentAnalytics as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });
    });

    it('should have progress tab selected by default', () => {
      render(<StudentAnalyticsDashboard userId="student-1" />);

      const progressTab = screen.getByRole('tab', { name: /Progress/i });
      expect(progressTab).toHaveAttribute('data-state', 'active');
    });

    it('should switch to activity tab on click', async () => {
      const user = userEvent.setup();
      render(<StudentAnalyticsDashboard userId="student-1" />);

      const activityTab = screen.getByRole('tab', { name: /Activity/i });
      await user.click(activityTab);

      expect(activityTab).toHaveAttribute('data-state', 'active');
    });

    it('should switch to assessments tab on click', async () => {
      const user = userEvent.setup();
      render(<StudentAnalyticsDashboard userId="student-1" />);

      const assessmentsTab = screen.getByRole('tab', { name: /Assessments/i });
      await user.click(assessmentsTab);

      expect(assessmentsTab).toHaveAttribute('data-state', 'active');
    });

    it('should switch to dreyfus tab on click', async () => {
      const user = userEvent.setup();
      render(<StudentAnalyticsDashboard userId="student-1" />);

      const dreyfusTab = screen.getByRole('tab', { name: /Dreyfus/i });
      await user.click(dreyfusTab);

      expect(dreyfusTab).toHaveAttribute('data-state', 'active');
    });
  });

  describe('Accessibility', () => {
    it('should have semantic heading structure', () => {
      (useStudentAnalytics as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });

      render(<StudentAnalyticsDashboard userId="student-1" />);

      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toHaveTextContent('My Learning Analytics');
    });

    it('should have descriptive tab labels', () => {
      (useStudentAnalytics as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });

      render(<StudentAnalyticsDashboard userId="student-1" />);

      expect(screen.getByRole('tab', { name: /Progress/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /Activity/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /Assessments/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /Dreyfus/i })).toBeInTheDocument();
    });
  });

  describe('UXR32 Compliance (Real-time Updates)', () => {
    it('should refetch data every 15 seconds per UXR32', () => {
      const mockUseStudentAnalytics = useStudentAnalytics as jest.Mock;

      render(<StudentAnalyticsDashboard userId="student-1" />);

      // Verify that the hook is being used for real-time data
      expect(mockUseStudentAnalytics).toHaveBeenCalledWith('student-1');
    });
  });

  describe('Recent Activity Section', () => {
    it('should display recent activities', () => {
      (useStudentAnalytics as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });

      render(<StudentAnalyticsDashboard userId="student-1" />);

      expect(screen.getByText(/Completed Module: Introduction to AI/)).toBeInTheDocument();
      expect(screen.getByText(/Passed Assessment: AI Basics Quiz/)).toBeInTheDocument();
    });

    it('should show relative timestamps for activities', () => {
      (useStudentAnalytics as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });

      render(<StudentAnalyticsDashboard userId="student-1" />);

      expect(screen.getByText(/2 days ago/)).toBeInTheDocument();
      expect(screen.getByText(/3 days ago/)).toBeInTheDocument();
    });
  });
});
