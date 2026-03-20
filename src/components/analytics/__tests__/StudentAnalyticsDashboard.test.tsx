/**
 * Tests for StudentAnalyticsDashboard Component
 *
 * Tests rendering, data display, and interaction of the student analytics dashboard.
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { StudentAnalyticsDashboard } from '../StudentAnalyticsDashboard';
import { useStudentAnalytics } from '@/hooks/analytics/useStudentAnalytics';

jest.mock('@/hooks/analytics/useStudentAnalytics');

// Mock Recharts components to avoid JSDOM errors
jest.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  LineChart: ({ children }: any) => <div>{children}</div>,
  Line: () => <div />,
  BarChart: ({ children }: any) => <div>{children}</div>,
  Bar: () => <div />,
  XAxis: () => <div />,
  YAxis: () => <div />,
  CartesianGrid: () => <div />,
  Tooltip: () => <div />,
  Cell: () => <div />,
}));

describe('StudentAnalyticsDashboard', () => {
  const mockUserId = 'student-123';
  
  const mockData = {
    summary: {
      totalCoursesEnrolled: 5,
      totalCoursesCompleted: 3,
      totalCertificates: 2,
      currentStage: 'Intermediate',
      averageScore: 87
    },
    courseProgress: [
      { 
        course_id: 'ai-101', 
        current_progress_percentage: 45,
        courses: { title: 'AI Foundations' },
        modules: { title: 'Neural Networks' }
      }
    ],
    activityHistory: [
      { week: 'Week 1', hours: 5 },
      { week: 'Week 2', hours: 8 }
    ],
    assessmentPerformance: [
      { course: 'AI Basics', score: 92, status: 'passed' }
    ],
    recentActivity: [
      { type: 'certificate', title: 'Earned Certificate: AI Basics', timestamp: new Date().toISOString() }
    ],
    dreyfus: {
      currentStage: 'Intermediate',
      nextStage: 'Competent',
      progressToNext: 60,
      requirements: [
        { label: 'Complete 2 courses', completed: true, current: 2, target: 2 }
      ]
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render dashboard title', () => {
    (useStudentAnalytics as jest.Mock).mockReturnValue({
      data: mockData,
      isLoading: false,
      error: null,
    });

    render(<StudentAnalyticsDashboard userId={mockUserId} />);

    expect(screen.getByText(/My Learning Dashboard/i)).toBeInTheDocument();
  });

  it('should display overview metrics', () => {
    (useStudentAnalytics as jest.Mock).mockReturnValue({
      data: mockData,
      isLoading: false,
      error: null,
    });

    render(<StudentAnalyticsDashboard userId={mockUserId} />);

    expect(screen.getByText('Courses Enrolled')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('Courses Completed')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('Certificates')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('should show Dreyfus stage badge', () => {
    (useStudentAnalytics as jest.Mock).mockReturnValue({
      data: mockData,
      isLoading: false,
      error: null,
    });

    render(<StudentAnalyticsDashboard userId={mockUserId} />);

    const badges = screen.getAllByText('Intermediate');
    expect(badges.length).toBeGreaterThan(0);
  });

  it('should render "Continue Learning" CTA', () => {
    (useStudentAnalytics as jest.Mock).mockReturnValue({
      data: mockData,
      isLoading: false,
      error: null,
    });

    render(<StudentAnalyticsDashboard userId={mockUserId} />);

    expect(screen.getByText('Resume Learning')).toBeInTheDocument();
  });

  it('should display empty state when no courses enrolled', () => {
    (useStudentAnalytics as jest.Mock).mockReturnValue({
      data: { summary: { totalCoursesEnrolled: 0 } },
      isLoading: false,
      error: null,
    });

    render(<StudentAnalyticsDashboard userId={mockUserId} />);

    expect(screen.getByText('Welcome to Your AI Journey!')).toBeInTheDocument();
  });

  it('should display error message on fetch failure', () => {
    (useStudentAnalytics as jest.Mock).mockReturnValue({
      data: null,
      isLoading: false,
      error: new Error('Network Error'),
    });

    render(<StudentAnalyticsDashboard userId={mockUserId} />);

    expect(screen.getByText('Oops! Something went wrong')).toBeInTheDocument();
    expect(screen.getByText('Network Error')).toBeInTheDocument();
  });
});
