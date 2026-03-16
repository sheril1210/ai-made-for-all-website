import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ProfessionalDashboard } from './ProfessionalDashboard';
import * as useProfessionalAnalyticsModule from '@/hooks/analytics/useProfessionalAnalytics';

// Mock the analytics hooks
jest.mock('@/hooks/analytics/useProfessionalAnalytics');
jest.mock('@/contexts/auth');

const mockUseAuth = require('@/contexts/auth').useAuth as jest.Mock;

describe('ProfessionalDashboard', () => {
  let queryClient: QueryClient;

  const mockAnalytics = {
    user_id: 'user-123',
    total_courses_completed: 8,
    total_certificates_earned: 5,
    current_dreyfus_stage: 'Competent',
    total_learning_hours: 124,
    latest_activity_at: new Date().toISOString(),
  };

  const mockSkills = [
    {
      skill_name: 'Machine Learning',
      skill_category: 'AI',
      proficiency_level: 'Competent',
      percentage_complete: 85,
      courses_related_count: 3,
    },
    {
      skill_name: 'Neural Networks',
      skill_category: 'AI',
      proficiency_level: 'Intermediate',
      percentage_complete: 72,
      courses_related_count: 2,
    },
  ];

  const mockCertificates = [
    {
      certificate_id: 'cert-1',
      course_title: 'AI Fundamentals',
      earned_date: '2024-01-15',
      certificate_url: 'https://example.com/cert1.pdf',
      certificate_number: 'CERT-001',
    },
  ];

  const mockTrajectory = [
    {
      event_type: 'course_completion',
      event_date: '2024-09-15',
      course_title: 'Advanced AI Applications',
      description: 'Completed "Advanced AI Applications"',
      milestone_type: 'course_completion',
    },
  ];

  const mockRecommendations = [
    {
      course_id: 'course-1',
      course_title: 'Advanced Machine Learning',
      course_slug: 'advanced-machine-learning',
      course_description: 'Build on your ML expertise',
      recommendation_reason: 'Targeting your next stage: Proficient',
      target_dreyfus_stage: 'Proficient',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });
    mockUseAuth.mockReturnValue({
      user: { id: 'user-123', email: 'professional@example.com' },
    });
  });

  describe('Rendering', () => {
    it('should render dashboard title and description', () => {
      const spies = setupHookSpies();
      render(
        <QueryClientProvider client={queryClient}>
          <ProfessionalDashboard />
        </QueryClientProvider>
      );

      expect(screen.getByText('Analytics Dashboard')).toBeInTheDocument();
      expect(screen.getByText(/Track your skill progression/i)).toBeInTheDocument();
    });

    it('should render loading state initially', () => {
      const spies = setupHookSpies('loading');
      render(
        <QueryClientProvider client={queryClient}>
          <ProfessionalDashboard />
        </QueryClientProvider>
      );

      expect(screen.getByRole('status')).toBeInTheDocument();
    });

    it('should render professional summary cards', async () => {
      const spies = setupHookSpies('success');
      render(
        <QueryClientProvider client={queryClient}>
          <ProfessionalDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Courses Completed')).toBeInTheDocument();
        expect(screen.getByText('8')).toBeInTheDocument();
        expect(screen.getByText('Certificates Earned')).toBeInTheDocument();
        expect(screen.getByText('5')).toBeInTheDocument();
      });
    });

    it('should render skill progress section', async () => {
      const spies = setupHookSpies('success');
      render(
        <QueryClientProvider client={queryClient}>
          <ProfessionalDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Skill Progress')).toBeInTheDocument();
        expect(screen.getByText('Machine Learning')).toBeInTheDocument();
      });
    });

    it('should render certificate showcase', async () => {
      const spies = setupHookSpies('success');
      render(
        <QueryClientProvider client={queryClient}>
          <ProfessionalDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Certificate Showcase')).toBeInTheDocument();
        expect(screen.getAllByText(/AI Fundamentals/i).length).toBeGreaterThan(0);
      });
    });

    it('should render learning trajectory', async () => {
      const spies = setupHookSpies('success');
      render(
        <QueryClientProvider client={queryClient}>
          <ProfessionalDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Learning Trajectory')).toBeInTheDocument();
      });
    });

    it('should render recommended courses section', async () => {
      const spies = setupHookSpies('success');
      render(
        <QueryClientProvider client={queryClient}>
          <ProfessionalDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Next Steps')).toBeInTheDocument();
      });
    });
  });

  describe('Empty States', () => {
    it('should show message when no skills available', async () => {
      const spies = setupHookSpies('success', { skills: [] });
      render(
        <QueryClientProvider client={queryClient}>
          <ProfessionalDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('No skills identified yet. Complete course modules to see your progress.')).toBeInTheDocument();
      });
    });

    it('should show message when no certificates earned', async () => {
      const spies = setupHookSpies('success', { certificates: [] });
      render(
        <QueryClientProvider client={queryClient}>
          <ProfessionalDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Professional certificates will appear here once earned.')).toBeInTheDocument();
      });
    });
  });

  describe('Data Display', () => {
    it('should display correct Dreyfus stage badge', async () => {
      const spies = setupHookSpies('success');
      render(
        <QueryClientProvider client={queryClient}>
          <ProfessionalDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getAllByText('Competent').length).toBeGreaterThan(0);
      });
    });

    it('should display learning hours correctly', async () => {
      const spies = setupHookSpies('success');
      render(
        <QueryClientProvider client={queryClient}>
          <ProfessionalDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('124')).toBeInTheDocument();
      });
    });

    it('should display skill proficiency levels', async () => {
      const spies = setupHookSpies('success');
      render(
        <QueryClientProvider client={queryClient}>
          <ProfessionalDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getAllByText('Competent').length).toBeGreaterThan(0);
        expect(screen.getByText('Intermediate')).toBeInTheDocument();
      });
    });

    it('should display skill progress percentages', async () => {
      const spies = setupHookSpies('success');
      render(
        <QueryClientProvider client={queryClient}>
          <ProfessionalDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('85%')).toBeInTheDocument();
        expect(screen.getByText('72%')).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading structure', () => {
      setupHookSpies('success');
      render(
        <QueryClientProvider client={queryClient}>
          <ProfessionalDashboard />
        </QueryClientProvider>
      );

      const mainHeading = screen.getByRole('heading', { level: 1 });
      expect(mainHeading).toHaveTextContent('Analytics Dashboard');
    });

    it('should have descriptive button labels', async () => {
      const spies = setupHookSpies('success');
      render(
        <QueryClientProvider client={queryClient}>
          <ProfessionalDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        const shareButtons = screen.getAllByText(/Share/i);
        expect(shareButtons.length).toBeGreaterThan(0);
      });
    });

    it('should render progress bars with accessible labels', async () => {
      const spies = setupHookSpies('success');
      render(
        <QueryClientProvider client={queryClient}>
          <ProfessionalDashboard />
        </QueryClientProvider>
      );

      await waitFor(() => {
        const progressBars = screen.getAllByRole('progressbar');
        expect(progressBars.length).toBeGreaterThan(0);
      });
    });
  });

  // Helper function
  function setupHookSpies(state: string = 'success', overrides: any = {}) {
    const skills = overrides.skills !== undefined ? overrides.skills : mockSkills;
    const certificates = overrides.certificates !== undefined ? overrides.certificates : mockCertificates;

    const mockHooks = useProfessionalAnalyticsModule as any;

    if (state === 'loading') {
      mockHooks.useProfessionalAnalytics.mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      });
      mockHooks.useProfessionalSkillProgress.mockReturnValue({
        data: undefined,
        isLoading: true,
      });
      mockHooks.useProfessionalCertificates.mockReturnValue({
        data: undefined,
        isLoading: true,
      });
      mockHooks.useProfessionalLearningTrajectory.mockReturnValue({
        data: undefined,
        isLoading: true,
      });
      mockHooks.useProfessionalRecommendations.mockReturnValue({
        data: undefined,
        isLoading: true,
      });
    } else {
      mockHooks.useProfessionalAnalytics.mockReturnValue({
        data: mockAnalytics,
        isLoading: false,
        error: null,
      });
      mockHooks.useProfessionalSkillProgress.mockReturnValue({
        data: skills,
        isLoading: false,
      });
      mockHooks.useProfessionalCertificates.mockReturnValue({
        data: certificates,
        isLoading: false,
      });
      mockHooks.useProfessionalLearningTrajectory.mockReturnValue({
        data: mockTrajectory,
        isLoading: false,
      });
      mockHooks.useProfessionalRecommendations.mockReturnValue({
        data: mockRecommendations,
        isLoading: false,
      });
    }
  }
});
