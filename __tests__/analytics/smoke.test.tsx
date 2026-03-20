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
// Rely on global mocks in jest.setup.js
import '@/contexts/auth';
import '@/hooks/analytics/useAdminAnalytics';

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
    expect(screen.getByText(/Platform-Wide Analytics/i)).toBeInTheDocument();
  });
});
