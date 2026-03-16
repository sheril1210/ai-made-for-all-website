import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AdminDashboard } from './AdminDashboard';
import * as useAdminAnalyticsModule from '@/hooks/analytics/useAdminAnalytics';

// Mock the analytics hooks
jest.mock('@/hooks/analytics/useAdminAnalytics');
jest.mock('@/contexts/auth');

const mockUseAuth = require('@/contexts/auth').useAuth as jest.Mock;

// Mock ResizeObserver for Recharts
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

describe('AdminDashboard', () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  const mockAnalytics = {
    snapshot_date: '2024-12-12',
    total_users: 12450,
    total_students: 9200,
    total_teachers: 450,
    total_parents: 2100,
    total_professionals: 700,
    monthly_active_users: 8234,
    total_courses: 156,
    total_enrollments: 24890,
    total_certificates_issued: 5678,
    average_engagement_hours: 4.2,
  };

  const mockCourses = [
    {
      course_id: 'course-1',
      course_title: 'AI Fundamentals',
      total_enrollments: 4567,
      total_completions: 3567,
      completion_rate: 78,
      average_time_to_complete_hours: 24,
      average_assessment_score: 85,
      total_certificates_issued: 3562,
      snapshot_date: '2024-12-12',
    },
    {
      course_id: 'course-2',
      course_title: 'Machine Learning Basics',
      total_enrollments: 3890,
      total_completions: 2528,
      completion_rate: 65,
      average_time_to_complete_hours: 32,
      average_assessment_score: 82,
      total_certificates_issued: 2529,
      snapshot_date: '2024-12-12',
    },
  ];

  const mockGrowthTrends = [
    {
      period_date: '2024-11-12',
      student_registrations: 1200,
      teacher_registrations: 45,
      parent_registrations: 234,
      professional_registrations: 89,
      total_registrations: 1568,
    },
    {
      period_date: '2024-12-12',
      student_registrations: 1890,
      teacher_registrations: 67,
      parent_registrations: 289,
      professional_registrations: 134,
      total_registrations: 2380,
    },
  ];

  const mockEngagement = {
    daily_active_users: 3456,
    weekly_active_users: 5234,
    monthly_active_users: 8234,
    average_session_duration_minutes: 42,
    peak_activity_hour: 14,
  };

  const mockDreyfusDistribution = [
    { stage_name: 'Novice', user_count: 4356, percentage: 35 },
    { stage_name: 'Beginner', user_count: 3494, percentage: 28 },
    { stage_name: 'Intermediate', user_count: 2745, percentage: 22 },
    { stage_name: 'Competent', user_count: 1245, percentage: 10 },
    { stage_name: 'Proficient', user_count: 610, percentage: 5 },
  ];

  const mockAssessments = {
    platform_average_score: 85,
    pass_rate: 78,
    retry_rate: 25,
    total_assessments: 34567,
    passed_assessments: 26962,
  };

  const mockSystemHealth = {
    error_rate: 0.02,
    average_page_load_time_ms: 1200,
    api_response_time_ms: 120,
    storage_usage_gb: 42,
    storage_limit_gb: 50,
    storage_percentage: 84,
  };

  const mockDreyfusTrends = [
    { period_date: '2024-12-10', advancements: 5 },
    { period_date: '2024-12-11', advancements: 8 },
    { period_date: '2024-12-12', advancements: 12 },
  ];

  const mockCertificateTrends = [
    { period_month: '2024-10-01', certificates_issued: 450 },
    { period_month: '2024-11-01', certificates_issued: 520 },
    { period_month: '2024-12-01', certificates_issued: 600 },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAuth.mockReturnValue({
      user: { id: 'admin-123', email: 'admin@example.com' },
    });
  });

  describe('Rendering', () => {
    it('should render dashboard title and description', () => {
      setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      expect(screen.getByText('Platform Analytics Dashboard')).toBeInTheDocument();
      expect(screen.getByText(/Monitor platform health/i)).toBeInTheDocument();
    });

    it('should render loading state initially', () => {
      setupHookSpies('loading');
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      expect(screen.getByRole('status')).toBeInTheDocument();
    });

    it('should render key metrics cards', async () => {
      setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Total Users')).toBeInTheDocument();
        expect(screen.getByText('12450')).toBeInTheDocument();
      });
    });

    it('should render date range selector', () => {
      setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      const selector = screen.getByDisplayValue('Last 30 days');
      expect(selector).toBeInTheDocument();
    });

    it('should render export button', () => {
      setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      expect(screen.getByText('Export Report')).toBeInTheDocument();
    });
  });

  describe('Date Range Selection', () => {
    it('should update query when date range changes', async () => {
      setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      const selector = screen.getByDisplayValue('Last 30 days');
      fireEvent.change(selector, { target: { value: '90' } });

      await waitFor(() => {
        expect(selector).toHaveValue('90');
      });
    });

    it('should have all date range options', () => {
      setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      const selector = screen.getByDisplayValue('Last 30 days');
      const options = selector.querySelectorAll('option');
      expect(options.length).toBe(5); // 7, 30, 90, 365, 0 (All time)
    });
  });

  describe('Metric Display', () => {
    it('should display correct user counts', async () => {
      setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('12450')).toBeInTheDocument();
        expect(screen.getByText('8234')).toBeInTheDocument();
        expect(screen.getByText('User Role Breakdown')).toBeInTheDocument();
      });
    });

    it('should display course and enrollment metrics', async () => {
      setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('156')).toBeInTheDocument();
        expect(screen.getByText('24890')).toBeInTheDocument();
      });
    });

    it('should display engagement metrics', async () => {
      setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('3456')).toBeInTheDocument();
        expect(screen.getByText('42m')).toBeInTheDocument();
      });
    });

    it('should display assessment metrics', async () => {
      setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getAllByText('85%').length).toBeGreaterThan(0);
        expect(screen.getAllByText('78%').length).toBeGreaterThan(0);
      });
    });

    it('should display system health status', async () => {
      setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        const healthSection = screen.getByText('System Health Indicators');
        expect(healthSection).toBeInTheDocument();
      });
    });
  });

  describe('Data Validation', () => {
    it('should handle empty course data gracefully', async () => {
      setupHookSpies('success', { courses: [] });
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('No course data available')).toBeInTheDocument();
      });
    });

    it('should display top courses table', async () => {
      setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Top Courses Performance')).toBeInTheDocument();
        expect(screen.getAllByText('AI Fundamentals').length).toBeGreaterThan(0);
        expect(screen.getAllByText('View Details').length).toBeGreaterThan(0);
      });
    });

    it('should display Dreyfus distribution data', async () => {
      setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Novice')).toBeInTheDocument();
        expect(screen.getByText('35%')).toBeInTheDocument();
        expect(screen.getByText('Stage Advancements (30d)')).toBeInTheDocument();
      });
    });

    it('should display Certificate Issuance section', async () => {
      setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Certificate Issuance Trends')).toBeInTheDocument();
        expect(screen.getByText('Top Courses by Certificates')).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading hierarchy', () => {
      setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      const mainHeading = screen.getByRole('heading', { level: 1 });
      expect(mainHeading).toHaveTextContent('Platform Analytics Dashboard');
    });

    it('should have accessible metric labels', async () => {
      setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Total Users')).toBeInTheDocument();
        expect(screen.getByText('Monthly Active')).toBeInTheDocument();
      });
    });

    it('should have descriptive status badges', async () => {
      setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <AdminDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        const badges = screen.getAllByText(/Good|Warning|Critical/);
        expect(badges.length).toBeGreaterThan(0);
      });
    });
  });

  // Helper function
  function setupHookSpies(state: string = 'success', overrides: any = {}) {
    const courses = overrides.courses !== undefined ? overrides.courses : mockCourses;

    const mockHooks = useAdminAnalyticsModule as any;

    if (state === 'loading') {
      mockHooks.useAdminPlatformAnalytics.mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      });
      mockHooks.useAdminCourseAnalytics.mockReturnValue({
        data: undefined,
        isLoading: true,
      });
      mockHooks.useAdminUserGrowthTrends.mockReturnValue({
        data: undefined,
        isLoading: true,
      });
      mockHooks.useAdminEngagementMetrics.mockReturnValue({
        data: undefined,
        isLoading: true,
      });
      mockHooks.useAdminDreyfusDistribution.mockReturnValue({
        data: undefined,
        isLoading: true,
      });
      mockHooks.useAdminDreyfusAdvancementTrends.mockReturnValue({
        data: undefined,
        isLoading: true,
      });
      mockHooks.useAdminCertificateTrends.mockReturnValue({
        data: undefined,
        isLoading: true,
      });
      mockHooks.useAdminAssessmentMetrics.mockReturnValue({
        data: undefined,
        isLoading: true,
      });
      mockHooks.useAdminSystemHealth.mockReturnValue({
        data: undefined,
        isLoading: true,
      });
    } else {
      mockHooks.useAdminPlatformAnalytics.mockReturnValue({
        data: mockAnalytics,
        isLoading: false,
        error: null,
      });
      mockHooks.useAdminCourseAnalytics.mockReturnValue({
        data: courses,
        isLoading: false,
      });
      mockHooks.useAdminUserGrowthTrends.mockReturnValue({
        data: mockGrowthTrends,
        isLoading: false,
      });
      mockHooks.useAdminEngagementMetrics.mockReturnValue({
        data: mockEngagement,
        isLoading: false,
      });
      mockHooks.useAdminDreyfusDistribution.mockReturnValue({
        data: mockDreyfusDistribution,
        isLoading: false,
      });
      mockHooks.useAdminDreyfusAdvancementTrends.mockReturnValue({
        data: mockDreyfusTrends,
        isLoading: false,
      });
      mockHooks.useAdminCertificateTrends.mockReturnValue({
        data: mockCertificateTrends,
        isLoading: false,
      });
      mockHooks.useAdminAssessmentMetrics.mockReturnValue({
        data: mockAssessments,
        isLoading: false,
      });
      mockHooks.useAdminSystemHealth.mockReturnValue({
        data: mockSystemHealth,
        isLoading: false,
      });
    }
  }
});
