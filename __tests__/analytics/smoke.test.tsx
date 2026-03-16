import React from 'react';
import { render, screen } from '@testing-library/react';
import { AdminDashboard } from '@/components/analytics/AdminDashboard';
import { useAuth } from '@/contexts/auth';
import { 
  useAdminPlatformAnalytics, 
  useAdminCourseAnalytics, 
  useAdminUserGrowthTrends, 
  useAdminEngagementMetrics, 
  useAdminDreyfusDistribution, 
  useAdminAssessmentMetrics, 
  useAdminSystemHealth 
} from '@/hooks/analytics/useAdminAnalytics';
import '@testing-library/jest-dom';

// Simple mocks
jest.mock('@/contexts/auth', () => ({ useAuth: () => ({ user: { id: '1' } }) }));
jest.mock('@/hooks/analytics/useAdminAnalytics', () => ({
  useAdminPlatformAnalytics: () => ({ data: {}, isLoading: false }),
  useAdminCourseAnalytics: () => ({ data: [], isLoading: false }),
  useAdminUserGrowthTrends: () => ({ data: [], isLoading: false }),
  useAdminEngagementMetrics: () => ({ data: {}, isLoading: false }),
  useAdminDreyfusDistribution: () => ({ data: [], isLoading: false }),
  useAdminAssessmentMetrics: () => ({ data: {}, isLoading: false }),
  useAdminSystemHealth: () => ({ data: {}, isLoading: false }),
}));
jest.mock('@/hooks/analytics/useModerationAnalytics', () => ({
  useModerationAnalytics: () => ({ data: {}, isLoading: false })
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
jest.mock('next/link', () => ({ children }: any) => children);

describe('AdminDashboard Smoke Test', () => {
  it('renders without crashing', () => {
    render(<AdminDashboard />);
    expect(screen.getByText(/Platform Analytics Dashboard/i)).toBeInTheDocument();
  });
});
