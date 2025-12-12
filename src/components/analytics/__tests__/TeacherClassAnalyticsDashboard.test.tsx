/**
 * Tests for TeacherClassAnalyticsDashboard Component
 *
 * Tests class-wide analytics, at-risk detection, export functionality,
 * and teacher-specific features.
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TeacherClassAnalyticsDashboard } from '../TeacherClassAnalyticsDashboard';
import { useTeacherClassAnalytics } from '@/hooks/analytics/useTeacherAnalytics';

jest.mock('@/hooks/analytics/useTeacherAnalytics');
jest.mock('recharts', () => ({
  ...jest.requireActual('recharts'),
  ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  LineChart: ({ children }: any) => <div>{children}</div>,
  BarChart: ({ children }: any) => <div>{children}</div>,
  XAxis: () => null,
  YAxis: () => null,
  CartesianGrid: () => null,
  Tooltip: () => null,
  Legend: () => null,
  Line: () => null,
  Bar: () => null,
}));

describe('TeacherClassAnalyticsDashboard', () => {
  const mockClassData = [
    {
      class_id: 'class-1',
      teacher_id: 'teacher-1',
      class_name: 'AI Fundamentals',
      student_count: 24,
      avg_progress: 68,
      students_at_risk: 3,
      last_class_activity: new Date().toISOString(),
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    (useTeacherClassAnalytics as jest.Mock).mockReturnValue({
      data: mockClassData,
      isLoading: false,
      error: null,
    });
  });

  describe('Class Overview Section', () => {
    it('should display class analytics title', () => {
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      expect(screen.getByText('Class Analytics')).toBeInTheDocument();
    });

    it('should display metric cards with correct labels', () => {
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      expect(screen.getByText('Total Students')).toBeInTheDocument();
      expect(screen.getByText('Avg Course Completion')).toBeInTheDocument();
      expect(screen.getByText('Avg Assessment Score')).toBeInTheDocument();
      expect(screen.getByText('Students At Risk')).toBeInTheDocument();
    });

    it('should display at-risk count prominently', () => {
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const atRiskValue = screen.getByText('3');
      expect(atRiskValue).toBeInTheDocument();
    });

    it('should show completion rate percentage', () => {
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const completionRate = screen.getByText(/68%/);
      expect(completionRate).toBeInTheDocument();
    });
  });

  describe('Date Range Filter', () => {
    it('should display date range selector', () => {
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      expect(screen.getByText('Date Range:')).toBeInTheDocument();
    });

    it('should have date range options', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const selector = screen.getByRole('combobox', { name: /Date Range/ });
      await user.click(selector);

      expect(screen.getByText('Last 7 days')).toBeInTheDocument();
      expect(screen.getByText('Last 30 days')).toBeInTheDocument();
      expect(screen.getByText('Last 90 days')).toBeInTheDocument();
      expect(screen.getByText('All time')).toBeInTheDocument();
    });

    it('should change filter on selection', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const selector = screen.getByRole('combobox', { name: /Date Range/ });
      await user.click(selector);

      const option = screen.getByText('Last 7 days');
      await user.click(option);

      // Verify selection changed
      expect(selector).toHaveTextContent('Last 7 days');
    });
  });

  describe('Tab Navigation', () => {
    it('should display all analytics tabs', () => {
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      expect(screen.getByRole('tab', { name: /Trends/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /Courses/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /Students/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /At Risk/i })).toBeInTheDocument();
    });

    it('should switch tabs on click', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const coursesTab = screen.getByRole('tab', { name: /Courses/i });
      await user.click(coursesTab);

      expect(coursesTab).toHaveAttribute('data-state', 'active');
    });
  });

  describe('Course Performance Section', () => {
    it('should display course performance table', () => {
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const coursesTab = screen.getByRole('tab', { name: /Courses/i });
      userEvent.click(coursesTab);

      expect(screen.getByText('Course Performance')).toBeInTheDocument();
    });

    it('should show course table columns', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const coursesTab = screen.getByRole('tab', { name: /Courses/i });
      await user.click(coursesTab);

      expect(screen.getByText('Course Title')).toBeInTheDocument();
      expect(screen.getByText('Students Enrolled')).toBeInTheDocument();
      expect(screen.getByText('Avg Completion Rate')).toBeInTheDocument();
      expect(screen.getByText('Avg Score')).toBeInTheDocument();
    });

    it('should display course data in table', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const coursesTab = screen.getByRole('tab', { name: /Courses/i });
      await user.click(coursesTab);

      expect(screen.getByText('AI Fundamentals')).toBeInTheDocument();
      expect(screen.getByText('24')).toBeInTheDocument(); // Students
      expect(screen.getByText(/72%/)).toBeInTheDocument(); // Completion rate
    });

    it('should have view details button for each course', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const coursesTab = screen.getByRole('tab', { name: /Courses/i });
      await user.click(coursesTab);

      const viewButtons = screen.getAllByRole('button', { name: /View/i });
      expect(viewButtons.length).toBeGreaterThan(0);
    });
  });

  describe('Student Performance Section', () => {
    it('should display student performance table', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const studentsTab = screen.getByRole('tab', { name: /Students/i });
      await user.click(studentsTab);

      expect(screen.getByText('Individual Student Performance')).toBeInTheDocument();
    });

    it('should have student search functionality', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const studentsTab = screen.getByRole('tab', { name: /Students/i });
      await user.click(studentsTab);

      const searchInput = screen.getByPlaceholderText(/Search student name/i);
      expect(searchInput).toBeInTheDocument();
    });

    it('should have status filter', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const studentsTab = screen.getByRole('tab', { name: /Students/i });
      await user.click(studentsTab);

      const statusFilter = screen.getByRole('combobox');
      await user.click(statusFilter);

      expect(screen.getByText('All Status')).toBeInTheDocument();
      expect(screen.getByText('On Track')).toBeInTheDocument();
      expect(screen.getByText('At Risk')).toBeInTheDocument();
      expect(screen.getByText('Inactive')).toBeInTheDocument();
    });

    it('should display student names', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const studentsTab = screen.getByRole('tab', { name: /Students/i });
      await user.click(studentsTab);

      expect(screen.getByText('Sarah Chen')).toBeInTheDocument();
      expect(screen.getByText('Mike Johnson')).toBeInTheDocument();
    });

    it('should show status badges for each student', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const studentsTab = screen.getByRole('tab', { name: /Students/i });
      await user.click(studentsTab);

      expect(screen.getByText('On Track')).toBeInTheDocument();
      const atRiskBadges = screen.getAllByText('At Risk');
      expect(atRiskBadges.length).toBeGreaterThan(0);
    });

    it('should filter students by status', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const studentsTab = screen.getByRole('tab', { name: /Students/i });
      await user.click(studentsTab);

      const statusFilter = screen.getByRole('combobox');
      await user.click(statusFilter);

      const atRiskOption = screen.getByText('At Risk');
      await user.click(atRiskOption);

      // Should now show only at-risk students
      expect(screen.getByText('Mike Johnson')).toBeInTheDocument();
    });

    it('should search students by name', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const studentsTab = screen.getByRole('tab', { name: /Students/i });
      await user.click(studentsTab);

      const searchInput = screen.getByPlaceholderText(/Search student name/i);
      await user.type(searchInput, 'Sarah');

      expect(screen.getByText('Sarah Chen')).toBeInTheDocument();
    });

    it('should have export to CSV button', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const studentsTab = screen.getByRole('tab', { name: /Students/i });
      await user.click(studentsTab);

      const exportButton = screen.getByRole('button', { name: /Export to CSV/i });
      expect(exportButton).toBeInTheDocument();
    });
  });

  describe('Students At Risk Section', () => {
    it('should display at-risk alerts section', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const atRiskTab = screen.getByRole('tab', { name: /At Risk/i });
      await user.click(atRiskTab);

      expect(screen.getByText(/Students At Risk/i)).toBeInTheDocument();
    });

    it('should list at-risk students with reasons', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const atRiskTab = screen.getByRole('tab', { name: /At Risk/i });
      await user.click(atRiskTab);

      expect(screen.getByText('⚠️ Mike Johnson')).toBeInTheDocument();
      expect(screen.getByText(/Low completion rate/)).toBeInTheDocument();
    });

    it('should have send message button for each at-risk student', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const atRiskTab = screen.getByRole('tab', { name: /At Risk/i });
      await user.click(atRiskTab);

      const messageButtons = screen.getAllByRole('button', { name: /Send Message/i });
      expect(messageButtons.length).toBeGreaterThan(0);
    });
  });

  describe('Loading States', () => {
    it('should display loading skeleton during data fetch', () => {
      (useTeacherClassAnalytics as jest.Mock).mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      });

      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      // Skeleton loaders should be visible
      const skeletons = screen.getAllByRole('presentation');
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading hierarchy', () => {
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const mainHeading = screen.getByRole('heading', { level: 1 });
      expect(mainHeading).toHaveTextContent('Class Analytics');
    });

    it('should have semantic table structure', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const coursesTab = screen.getByRole('tab', { name: /Courses/i });
      await user.click(coursesTab);

      const table = screen.getByRole('table');
      expect(table).toBeInTheDocument();
    });

    it('should have accessible status alerts for at-risk students', async () => {
      const user = userEvent.setup();
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      const atRiskTab = screen.getByRole('tab', { name: /At Risk/i });
      await user.click(atRiskTab);

      const alerts = screen.getAllByRole('alert');
      expect(alerts.length).toBeGreaterThan(0);
    });
  });

  describe('Polling Frequency (AR37)', () => {
    it('should use 30-second polling for teacher dashboard', () => {
      render(<TeacherClassAnalyticsDashboard teacherId="teacher-1" classId="class-1" />);

      // Verify the hook is called (actual polling interval tested in hook tests)
      expect(useTeacherClassAnalytics).toHaveBeenCalledWith('teacher-1');
    });
  });
});
