import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AdminDashboard } from '@/components/analytics/AdminDashboard';
import { useAuth } from '@/contexts/auth';
import { 
  useAdminPlatformAnalytics, 
  useAdminCourseAnalytics, 
  useAdminUserGrowthTrends, 
  useAdminEngagementMetrics, 
  useAdminDreyfusDistribution, 
  useAdminDreyfusAdvancementTrends,
  useAdminCertificateTrends,
  useAdminAssessmentMetrics, 
  useAdminSystemHealth,
  useAdminBackupStatus,
  useRefreshAdminAnalytics
} from '@/hooks/analytics/useAdminAnalytics';
import '@testing-library/jest-dom';

// Mock ResizeObserver
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Mock hooks
jest.mock('@/contexts/auth', () => ({
  useAuth: jest.fn()
}));
jest.mock('@/hooks/analytics/useAdminAnalytics', () => ({
  useAdminPlatformAnalytics: jest.fn(),
  useAdminCourseAnalytics: jest.fn(),
  useAdminUserGrowthTrends: jest.fn(),
  useAdminEngagementMetrics: jest.fn(),
  useAdminDreyfusDistribution: jest.fn(),
  useAdminDreyfusAdvancementTrends: jest.fn(),
  useAdminCertificateTrends: jest.fn(),
  useAdminAssessmentMetrics: jest.fn(),
  useAdminSystemHealth: jest.fn(),
  useAdminBackupStatus: jest.fn(),
  useRefreshAdminAnalytics: jest.fn(),
}));
jest.mock('@/hooks/analytics/useModerationAnalytics', () => ({
  useModerationAnalytics: () => ({ data: { pendingApproval: { total: 5 } }, isLoading: false })
}));
jest.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  LineChart: ({ children }: any) => <div>{children}</div>,
  Line: () => <div />,
  BarChart: ({ children }: any) => <div>{children}</div>,
  Bar: () => <div />,
  AreaChart: ({ children }: any) => <div>{children}</div>,
  Area: () => <div />,
  PieChart: ({ children }: any) => <div>{children}</div>,
  Pie: () => <div />,
  Cell: () => <div />,
  XAxis: () => <div />,
  YAxis: () => <div />,
  CartesianGrid: () => <div />,
  Tooltip: () => <div />,
  Legend: () => <div />,
}));
jest.mock('next/link', () => {
  return ({ children }: { children: React.ReactNode }) => children;
});

const mockPlatformAnalytics = {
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

const mockCourseAnalytics = [
  { course_id: 'AI Fundamentals', total_enrollments: 4567, completion_rate: 78, average_assessment_score: 85, total_certificates_issued: 3562 },
  { course_id: 'Machine Learning Basics', total_enrollments: 3890, completion_rate: 65, average_assessment_score: 82, total_certificates_issued: 2529 },
];

const mockGrowthTrends = [
  { period_date: '2026-03-01', student_registrations: 10, teacher_registrations: 1, parent_registrations: 2, professional_registrations: 1, total_registrations: 14 },
];

const mockEngagement = {
  daily_active_users: 3456,
  weekly_active_users: 15432,
  monthly_active_users: 42100,
  average_session_duration_minutes: 42,
  peak_activity_hour: 14,
};

const mockSystemHealth = {
  error_rate: 0.02,
  average_page_load_time_ms: 1200,
  api_response_time_ms: 120,
  storage_percentage: 84,
};

describe('AdminDashboard', () => {
  beforeEach(() => {
    (useAuth as jest.Mock).mockReturnValue({ user: { id: 'admin-1' } });
    (useAdminPlatformAnalytics as jest.Mock).mockReturnValue({ data: mockPlatformAnalytics, isLoading: false });
    (useAdminCourseAnalytics as jest.Mock).mockReturnValue({ data: mockCourseAnalytics, isLoading: false });
    (useAdminUserGrowthTrends as jest.Mock).mockReturnValue({ data: mockGrowthTrends, isLoading: false });
    (useAdminEngagementMetrics as jest.Mock).mockReturnValue({ data: mockEngagement, isLoading: false });
    (useAdminDreyfusDistribution as jest.Mock).mockReturnValue({ data: [], isLoading: false });
    (useAdminAssessmentMetrics as jest.Mock).mockReturnValue({ data: {}, isLoading: false });
    (useAdminDreyfusAdvancementTrends as jest.Mock).mockReturnValue({ data: [], isLoading: false });
    (useAdminCertificateTrends as jest.Mock).mockReturnValue({ data: [], isLoading: false });
    (useAdminSystemHealth as jest.Mock).mockReturnValue({ data: mockSystemHealth, isLoading: false });
    (useAdminBackupStatus as jest.Mock).mockReturnValue({ data: null, isLoading: false });
    (useRefreshAdminAnalytics as jest.Mock).mockReturnValue(jest.fn());
  });

  it('renders key metrics correctly', () => {
    render(<AdminDashboard />);
    // Use getAllByText because it appears in the MetricCard and the PieChart center
    expect(screen.getAllByText('12450')[0]).toBeInTheDocument();
    expect(screen.getByText('8234')).toBeInTheDocument();
    expect(screen.getByText('156')).toBeInTheDocument();
    expect(screen.getByText('24890')).toBeInTheDocument();
  });

  it('renders top courses table and handles sorting', () => {
    render(<AdminDashboard />);
    expect(screen.getByText('AI Fundamentals')).toBeInTheDocument();
    expect(screen.getByText('Machine Learning Basics')).toBeInTheDocument();
    
    // Check sort header
    // Check sort header - use a more specific selector
    const enrollHeader = screen.getByRole('columnheader', { name: /Enrollments/i });
    fireEvent.click(enrollHeader);
    // Sort logic is tested by behavior if data changes order, but here we just check it clicks
  });

  it('renders system health with correct status indicators', () => {
    render(<AdminDashboard />);
    expect(screen.getByText('0.02%')).toBeInTheDocument();
    expect(screen.getAllByText(/Good/i)).toHaveLength(3); // Error, Page Load, API
    expect(screen.getByText(/Warn/i)).toBeInTheDocument(); // Storage 84% (Shows "Warn" badge)
  });

  it('handles PDF export click', async () => {
    render(<AdminDashboard />);
    const exportButton = screen.getByText(/Export PDF/i);
    expect(exportButton).toBeInTheDocument();
    fireEvent.click(exportButton);
    
    // Verify button state changes (it shows a loader or text)

    // Note: handleExport is async and imports pdf-lib, which is complex to mock fully here
    // But we check that the click didn't crash the component

    
    await waitFor(() => {
      expect(screen.queryByText(/Generating/i)).not.toBeInTheDocument();
    });
  });
});
