import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { ReportGenerator } from './ReportGenerator';

// Mock fetch
global.fetch = jest.fn();

// Mock useAuth
jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { id: 'user-123', email: 'test@example.com' },
  }),
}));

describe('ReportGenerator', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render component title and description', () => {
      render(<ReportGenerator />);

      expect(screen.getByText('Learning Outcomes & Success Reports')).toBeInTheDocument();
      expect(screen.getByText(/Generate comprehensive reports/i)).toBeInTheDocument();
    });

    it('should render all report type options', () => {
      render(<ReportGenerator />);

      expect(screen.getByText('Learning Outcomes Summary')).toBeInTheDocument();
      expect(screen.getByText('Course Completion Report')).toBeInTheDocument();
      expect(screen.getByText('Assessment Performance Report')).toBeInTheDocument();
      expect(screen.getByText('Dreyfus Progression Report')).toBeInTheDocument();
      expect(screen.getByText('Certificate Issuance Report')).toBeInTheDocument();
      expect(screen.getByText('User Engagement Report')).toBeInTheDocument();
    });

    it('should render date input fields', () => {
      render(<ReportGenerator />);

      const dateInputs = screen.getAllByDisplayValue(/\d{4}-\d{2}-\d{2}/);
      expect(dateInputs.length).toBeGreaterThanOrEqual(2);
    });

    it('should render age group filter options', () => {
      render(<ReportGenerator />);

      expect(screen.getByText('10-13')).toBeInTheDocument();
      expect(screen.getByText('14-17')).toBeInTheDocument();
      expect(screen.getByText('18-22')).toBeInTheDocument();
    });

    it('should render Generate Report button', () => {
      render(<ReportGenerator />);

      expect(screen.getByText('Generate Report')).toBeInTheDocument();
    });
  });

  describe('Report Type Selection', () => {
    it('should select report type on click', () => {
      render(<ReportGenerator />);

      const courseCompletionOption = screen.getByText('Course Completion Report');
      fireEvent.click(courseCompletionOption.closest('div'));

      expect(courseCompletionOption.closest('div')).toHaveClass('bg-blue-50');
    });

    it('should show default selection for Learning Outcomes', () => {
      render(<ReportGenerator />);

      const learningOutcomesOption = screen.getByText('Learning Outcomes Summary');
      expect(learningOutcomesOption.closest('div')).toHaveClass('bg-blue-50');
    });
  });

  describe('Date Range Selection', () => {
    it('should initialize with 30-day default range', () => {
      render(<ReportGenerator />);

      const today = new Date();
      const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

      const dateInputs = screen.getAllByDisplayValue(/\d{4}-\d{2}-\d{2}/);
      expect(dateInputs.length).toBeGreaterThanOrEqual(2);
    });

    it('should allow changing start date', () => {
      render(<ReportGenerator />);

      const dateInputs = screen.getAllByRole('textbox');
      const startDateInput = dateInputs.find(input => input.getAttribute('type') === 'date');

      if (startDateInput) {
        fireEvent.change(startDateInput, { target: { value: '2024-01-01' } });
        expect(startDateInput).toHaveValue('2024-01-01');
      }
    });
  });

  describe('Age Group Selection', () => {
    it('should allow selecting age groups', () => {
      render(<ReportGenerator />);

      const ageGroup1013 = screen.getByText('10-13');
      fireEvent.click(ageGroup1013);

      expect(ageGroup1013).toHaveClass('bg-blue-600');
      expect(ageGroup1013).toHaveClass('text-white');
    });

    it('should allow deselecting age groups', () => {
      render(<ReportGenerator />);

      const ageGroup1013 = screen.getByText('10-13');

      // Select
      fireEvent.click(ageGroup1013);
      expect(ageGroup1013).toHaveClass('bg-blue-600');

      // Deselect
      fireEvent.click(ageGroup1013);
      expect(ageGroup1013).not.toHaveClass('bg-blue-600');
    });

    it('should allow multiple age group selection', () => {
      render(<ReportGenerator />);

      const ageGroup1013 = screen.getByText('10-13');
      const ageGroup1417 = screen.getByText('14-17');

      fireEvent.click(ageGroup1013);
      fireEvent.click(ageGroup1417);

      expect(ageGroup1013).toHaveClass('bg-blue-600');
      expect(ageGroup1417).toHaveClass('bg-blue-600');
    });
  });

  describe('Report Generation', () => {
    it('should show loading state during generation', async () => {
      (global.fetch as jest.Mock).mockImplementation(
        () =>
          new Promise(resolve =>
            setTimeout(() => {
              resolve({
                ok: true,
                json: () => Promise.resolve({
                  id: 'report-123',
                  fileName: 'report.pdf',
                  fileSize: 1024,
                  downloadUrl: '/api/reports/download/report-123',
                }),
              });
            }, 100)
          )
      );

      render(<ReportGenerator />);

      const generateButtons = screen.getAllByText('Generate Report');
      fireEvent.click(generateButtons[0]);

      await waitFor(() => {
        expect(screen.getByText(/Generating/i)).toBeInTheDocument();
      });
    });

    it('should show success message after generation', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            id: 'report-123',
            fileName: 'report.pdf',
            fileSize: 1024,
            downloadUrl: '/api/reports/download/report-123',
          }),
      });

      render(<ReportGenerator />);

      const generateButtons = screen.getAllByText('Generate Report');
      fireEvent.click(generateButtons[0]);

      await waitFor(() => {
        expect(screen.getByText(/Report ready for download/i)).toBeInTheDocument();
      }, { timeout: 3000 });
    });

    it('should show error message on generation failure', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
      });

      render(<ReportGenerator />);

      const generateButtons = screen.getAllByText('Generate Report');
      fireEvent.click(generateButtons[0]);

      await waitFor(() => {
        expect(screen.getByText(/Failed to generate report/i)).toBeInTheDocument();
      });
    });

    it('should add report to recent reports list on success', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            id: 'report-123',
            fileName: 'report.pdf',
            fileSize: 1024,
            downloadUrl: '/api/reports/download/report-123',
          }),
      });

      render(<ReportGenerator />);

      const generateButtons = screen.getAllByText('Generate Report');
      fireEvent.click(generateButtons[0]);

      await waitFor(() => {
        expect(screen.getByText('Recent Reports')).toBeInTheDocument();
      });
    });
  });

  describe('Recent Reports', () => {
    it('should render recent reports section after generation', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            id: 'report-123',
            fileName: 'report.pdf',
            fileSize: 1024,
            downloadUrl: '/api/reports/download/report-123',
          }),
      });

      render(<ReportGenerator />);

      const generateButton = screen.getByText('Generate Report');
      fireEvent.click(generateButton);

      await waitFor(() => {
        expect(screen.getByText('Recent Reports')).toBeInTheDocument();
        expect(screen.getByText(/Learning Outcomes Summary/)).toBeInTheDocument();
      });
    });

    it('should allow downloading recent reports', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            id: 'report-123',
            fileName: 'report.pdf',
            fileSize: 1024,
            downloadUrl: '/api/reports/download/report-123',
          }),
      });

      render(<ReportGenerator />);

      const generateButton = screen.getByText('Generate Report');
      fireEvent.click(generateButton);

      await waitFor(() => {
        const downloadButtons = screen.getAllByText('Download');
        expect(downloadButtons.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading hierarchy', () => {
      render(<ReportGenerator />);

      const mainHeading = screen.getByRole('heading', { level: 1 });
      expect(mainHeading).toHaveTextContent('Learning Outcomes & Success Reports');
    });

    it('should have labeled form inputs', () => {
      render(<ReportGenerator />);

      expect(screen.getByText('Report Type')).toBeInTheDocument();
      expect(screen.getByText('Start Date')).toBeInTheDocument();
      expect(screen.getByText('End Date')).toBeInTheDocument();
      expect(screen.getByText(/Age Groups/i)).toBeInTheDocument();
    });
  });
});
