/**
 * Tests for ParentChildAnalyticsDashboard Component
 *
 * Tests parent-specific features including child selection,
 * privacy protections, and guidance tips.
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ParentChildAnalyticsDashboard } from '../ParentChildAnalyticsDashboard';
import { useParentLinkedChildren, useParentChildAnalytics } from '@/hooks/analytics/useParentAnalytics';

jest.mock('@/hooks/analytics/useParentAnalytics');

describe('ParentChildAnalyticsDashboard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('No Children State', () => {
    it('should display empty state when no children linked', () => {
      (useParentLinkedChildren as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });

      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      expect(screen.getByText('No children linked to your account')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Link Child Account/i })).toBeInTheDocument();
    });
  });

  describe('Single Child', () => {
    beforeEach(() => {
      (useParentLinkedChildren as jest.Mock).mockReturnValue({
        data: ['child-1'],
        isLoading: false,
        error: null,
      });

      (useParentChildAnalytics as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });
    });

    it('should not display child selector with single child', () => {
      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      const selector = screen.queryByText('Select Child:');
      expect(selector).not.toBeInTheDocument();
    });

    it('should display child metrics', () => {
      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      expect(screen.getByText('Courses Enrolled')).toBeInTheDocument();
      expect(screen.getByText('Courses Completed')).toBeInTheDocument();
      expect(screen.getByText('Certificates Earned')).toBeInTheDocument();
    });
  });

  describe('Multiple Children', () => {
    beforeEach(() => {
      (useParentLinkedChildren as jest.Mock).mockReturnValue({
        data: ['child-1', 'child-2', 'child-3'],
        isLoading: false,
        error: null,
      });

      (useParentChildAnalytics as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });
    });

    it('should display child selector with multiple children', () => {
      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      expect(screen.getByText('Select Child:')).toBeInTheDocument();
    });

    it('should switch child analytics on selection change', async () => {
      const user = userEvent.setup();
      (useParentChildAnalytics as jest.Mock).mockClear();
      (useParentChildAnalytics as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });

      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      const selector = screen.getByRole('combobox');
      await user.click(selector);

      // Select second child
      const childOption = screen.getByText('child-2');
      await user.click(childOption);

      // Verify analytics hook is called with new child
      await waitFor(() => {
        expect(useParentChildAnalytics).toHaveBeenCalledWith(
          'parent-1',
          expect.stringContaining('child-2'),
        );
      });
    });
  });

  describe('Privacy Features', () => {
    beforeEach(() => {
      (useParentLinkedChildren as jest.Mock).mockReturnValue({
        data: ['child-1'],
        isLoading: false,
        error: null,
      });

      (useParentChildAnalytics as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });
    });

    it('should display course progress but not full assessment details', () => {
      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      // Should show course progress
      expect(screen.getByText('Course Progress')).toBeInTheDocument();

      // Should NOT expose raw assessment data
      const assessmentSectionText = screen.queryByText(/detailed assessment/i);
      expect(assessmentSectionText).not.toBeInTheDocument();
    });

    it('should show activity summaries without Q&A content', () => {
      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      // Should show activity summary
      expect(screen.getByText('Recent Activity (Last 7 Days)')).toBeInTheDocument();

      // Activities should be general (no Q&A details)
      expect(screen.getByText(/Completed Module:/)).toBeInTheDocument();
      expect(screen.getByText(/Passed Assessment:/)).toBeInTheDocument();
    });

    it('should not display sensitive assessment questions', () => {
      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      const sensitiveContent = ['quiz questions', 'assessment answers', 'q&a responses'];
      sensitiveContent.forEach((content) => {
        expect(screen.queryByText(new RegExp(content, 'i'))).not.toBeInTheDocument();
      });
    });
  });

  describe('Parent Guidance Tips', () => {
    beforeEach(() => {
      (useParentLinkedChildren as jest.Mock).mockReturnValue({
        data: ['child-1'],
        isLoading: false,
        error: null,
      });

      (useParentChildAnalytics as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });
    });

    it('should display parent guidance tips section', () => {
      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      expect(screen.getByText('Parent Guidance Tips')).toBeInTheDocument();
    });

    it('should show encouraging message for good progress', () => {
      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      expect(screen.getByText(/doing great/i)).toBeInTheDocument();
      expect(screen.getByText(/consistently active/i)).toBeInTheDocument();
    });

    it('should display celebration tip for achievements', () => {
      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      expect(screen.getByText(/Celebrate/i)).toBeInTheDocument();
    });
  });

  describe('Certificates Section', () => {
    beforeEach(() => {
      (useParentLinkedChildren as jest.Mock).mockReturnValue({
        data: ['child-1'],
        isLoading: false,
        error: null,
      });

      (useParentChildAnalytics as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });
    });

    it('should display earned certificates', () => {
      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      expect(screen.getByText('Certificates Earned')).toBeInTheDocument();
    });

    it('should have view and download options for certificates', () => {
      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      const viewButtons = screen.getAllByRole('button', { name: /View/i });
      const downloadButtons = screen.getAllByRole('button', { name: /Download/i });

      expect(viewButtons.length).toBeGreaterThan(0);
      expect(downloadButtons.length).toBeGreaterThan(0);
    });
  });

  describe('Recent Activity Timeline', () => {
    beforeEach(() => {
      (useParentLinkedChildren as jest.Mock).mockReturnValue({
        data: ['child-1'],
        isLoading: false,
        error: null,
      });

      (useParentChildAnalytics as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });
    });

    it('should show activity grouped by date', () => {
      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      expect(screen.getByText(/Wednesday, Dec 11/)).toBeInTheDocument();
      expect(screen.getByText(/Monday, Dec 9/)).toBeInTheDocument();
      expect(screen.getByText(/Friday, Dec 6/)).toBeInTheDocument();
    });

    it('should display activity types with icons', () => {
      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      expect(screen.getByText(/✓/)).toBeInTheDocument(); // Completed
      expect(screen.getByText(/📝/)).toBeInTheDocument(); // Assessment
      expect(screen.getByText(/🎓/)).toBeInTheDocument(); // Certificate
    });
  });

  describe('Loading States', () => {
    it('should display loading skeletons during data fetch', () => {
      (useParentLinkedChildren as jest.Mock).mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      });

      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      // Skeleton loaders should be visible
      const skeletons = screen.getAllByRole('presentation');
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  describe('Accessibility', () => {
    beforeEach(() => {
      (useParentLinkedChildren as jest.Mock).mockReturnValue({
        data: ['child-1'],
        isLoading: false,
        error: null,
      });

      (useParentChildAnalytics as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });
    });

    it('should have proper heading hierarchy', () => {
      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      const mainHeading = screen.getByRole('heading', { level: 1 });
      expect(mainHeading).toHaveTextContent("My Children's Progress");
    });

    it('should have semantic section structure', () => {
      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      expect(screen.getByText('Course Progress')).toBeInTheDocument();
      expect(screen.getByText('Recent Activity (Last 7 Days)')).toBeInTheDocument();
      expect(screen.getByText('Certificates Earned')).toBeInTheDocument();
    });
  });

  describe('Polling Frequency (AR37)', () => {
    beforeEach(() => {
      (useParentLinkedChildren as jest.Mock).mockReturnValue({
        data: ['child-1'],
        isLoading: false,
        error: null,
      });
    });

    it('should use 60-second polling for parent dashboard', () => {
      (useParentChildAnalytics as jest.Mock).mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });

      render(<ParentChildAnalyticsDashboard parentId="parent-1" />);

      // Verify the hook is called (actual polling interval tested in hook tests)
      expect(useParentChildAnalytics).toHaveBeenCalled();
    });
  });
});
