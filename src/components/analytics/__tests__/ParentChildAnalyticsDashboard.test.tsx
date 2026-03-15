/**
 * Tests for ParentChildAnalyticsDashboard Component
 *
 * Tests parent-specific features including child selection,
 * analytics display, and certificate interaction.
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ParentChildAnalyticsDashboard } from '../ParentChildAnalyticsDashboard';
import { 
  useParentLinkedChildren, 
  useParentChildSummary, 
  useParentChildRecentActivity, 
  useParentChildCourseModules 
} from '@/hooks/analytics/useParentAnalytics';
import { useRouter, useSearchParams } from 'next/navigation';

// Mock dependencies
jest.mock('@/hooks/analytics/useParentAnalytics');
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(() => ({
    get: jest.fn()
  }))
}));
jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn()
  }
}));

describe('ParentChildAnalyticsDashboard', () => {
  const mockParentId = 'parent-123';
  const mockRouter = { push: jest.fn() };
  
  const mockChildren = [
    { id: 'child-1', name: 'Child One' },
    { id: 'child-2', name: 'Child Two' }
  ];

  const mockSummary = {
    childName: 'Child One',
    aggregates: [
      {
        course_id: 'course-1',
        courses: { title: 'AI Fundamentals' },
        current_progress_percentage: 100,
        modules_completed: 5,
        last_activity_at: new Date().toISOString()
      },
      {
        course_id: 'course-2',
        courses: { title: 'Advanced Robotics' },
        current_progress_percentage: 45,
        modules_completed: 2,
        last_activity_at: new Date().toISOString()
      }
    ],
    progression: { current_stage: 'Intermediate' },
    certificates: [
      {
        id: 'cert-1',
        course_id: 'course-1',
        course_title: 'AI Fundamentals',
        issued_date: new Date().toISOString(),
        verification_url: 'https://verify.com/cert-1',
        pdf_url: 'https://verify.com/cert-1.pdf'
      }
    ]
  };

  const mockRecentActivity: any[] = [
    {
      type: 'module_completed',
      title: 'Module 1 Complete',
      date: new Date().toISOString(),
      detail: 'Completed Introduction to AI'
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue(mockRouter);
    
    (useParentLinkedChildren as jest.Mock).mockReturnValue({
      data: mockChildren,
      isLoading: false
    });

    (useParentChildSummary as jest.Mock).mockReturnValue({
      data: mockSummary,
      isLoading: false
    });

    (useParentChildRecentActivity as jest.Mock).mockReturnValue({
      data: mockRecentActivity,
      isLoading: false
    });

    (useParentChildCourseModules as jest.Mock).mockReturnValue({
      data: [],
      isLoading: false
    });
  });

  it('should display the child selector when multiple children are linked', () => {
    render(<ParentChildAnalyticsDashboard parentId={mockParentId} />);
    
    expect(screen.getByText('Child One')).toBeInTheDocument();
    expect(screen.getByText('Child Two')).toBeInTheDocument();
  });

  it('should display overview metrics correctly', () => {
    render(<ParentChildAnalyticsDashboard parentId={mockParentId} />);
    
    expect(screen.getByText('Enrolled')).toBeInTheDocument();
    // Metric card for Enrolled should specifically show 2
    const enrolledMetric = screen.getByText('Enrolled').closest('div')?.parentElement?.querySelector('.text-4xl');
    expect(enrolledMetric).toHaveTextContent('2');

    expect(screen.getByText('Completed')).toBeInTheDocument();
    const completedMetric = screen.getByText('Completed').closest('div')?.parentElement?.querySelector('.text-4xl');
    expect(completedMetric).toHaveTextContent('1');

    expect(screen.getByText('Certificates')).toBeInTheDocument();
    const certificatesMetric = screen.getByText('Certificates').closest('div')?.parentElement?.querySelector('.text-4xl');
    expect(certificatesMetric).toHaveTextContent('1');
  });

  it('should display course progress cards', () => {
    render(<ParentChildAnalyticsDashboard parentId={mockParentId} />);
    
    // Use getAllByText for titles as they might appear in metrics and cards
    const titles = screen.getAllByText(/AI Fundamentals/i);
    expect(titles.length).toBeGreaterThan(0);
    
    expect(screen.getByText(/Advanced Robotics/i)).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText('45%')).toBeInTheDocument();
  });

  describe('Certificate Interaction', () => {
    it('should display earned certificates with a View button', () => {
      render(<ParentChildAnalyticsDashboard parentId={mockParentId} />);
      
      const certificateSection = screen.getByText('Certificates Earned').closest('section');
      expect(certificateSection).toBeInTheDocument();
      
      // Look for the certificate card specifically
      const certCards = screen.getAllByText(/AI Fundamentals/i);
      expect(certCards.length).toBeGreaterThan(0);
      
      const viewButtons = screen.getAllByRole('button', { name: /View/i });
      expect(viewButtons.length).toBeGreaterThan(0);
    });

    it('should open the certificate preview modal when View is clicked', async () => {
      render(<ParentChildAnalyticsDashboard parentId={mockParentId} />);
      
      // Use exact match to avoid "View Details" buttons
      const viewButton = screen.getByRole('button', { name: /^View$/i });
      fireEvent.click(viewButton);
      
      // Modal should appear - wait for it as it might have an animation or be async
      await waitFor(() => {
        const modalHeaders = screen.getAllByText(/Certificate Details/i);
        expect(modalHeaders.length).toBeGreaterThan(0);
      });
    });

    it('should open the certificate preview modal when the card is clicked', async () => {
      render(<ParentChildAnalyticsDashboard parentId={mockParentId} />);
      
      // Find the card container that contains the title
      // The CertificateCard has the title in an h4
      const certTitle = screen.getAllByText('AI Fundamentals')[1]; // The one in the certificate card
      const certificateCard = certTitle.closest('.group'); 
      if (certificateCard) {
        fireEvent.click(certificateCard);
      }
      
      expect(screen.getByText('Certificate Details')).toBeInTheDocument();
    });
  });

  it('should display recent activity correctly', () => {
    render(<ParentChildAnalyticsDashboard parentId={mockParentId} />);
    
    expect(screen.getByText('Activity Timeline')).toBeInTheDocument();
    expect(screen.getByText('Module 1 Complete')).toBeInTheDocument();
    expect(screen.getByText('Completed Introduction to AI')).toBeInTheDocument();
  });

  it('should display parent guidance tips', () => {
    render(<ParentChildAnalyticsDashboard parentId={mockParentId} />);
    
    // Summary has 1 certificate, so "Celebrate Achievements!" tip should show
    expect(screen.getByText('Celebrate Achievements!')).toBeInTheDocument();
    expect(screen.getByText(/Child One has earned 1 certificate/)).toBeInTheDocument();
  });
});
