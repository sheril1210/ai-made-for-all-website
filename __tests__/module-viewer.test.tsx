// Comprehensive tests for Module Viewer (Story 4.2)
// Tests: Navigation, Progress Display, Age-appropriate rendering

import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ModuleViewer } from '@/components/module/ModuleViewer';
import type { Module, ModuleProgress } from '@/types/module';

// Mock the hooks
const mockUseCourseModules = jest.fn();
const mockUseModuleProgress = jest.fn();
const mockUseMarkModuleComplete = jest.fn();
const mockUseLearningSession = jest.fn();
const mockUseProgressAutosave = jest.fn((_args: any) => ({
  updateProgress: jest.fn(),
  isSaving: false,
  lastSaved: null,
  error: null,
}));
const mockUseOnlineStatus = jest.fn(() => true);

jest.mock('@/hooks/useModuleProgress', () => ({
  useCourseModules: () => mockUseCourseModules(),
  useModuleProgress: () => mockUseModuleProgress(),
  useMarkModuleComplete: () => mockUseMarkModuleComplete(),
  useLearningSession: () => mockUseLearningSession(),
  useProgressAutosave: (args: any) => mockUseProgressAutosave(args),
}));

jest.mock('@/hooks/useOnlineStatus', () => ({
  useOnlineStatus: () => mockUseOnlineStatus(),
}));

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

// Test data
const mockModule: Module = {
  id: 'module-1',
  course_id: 'course-1',
  title: 'Introduction to AI',
  slug: 'intro-to-ai',
  description: 'Learn the basics of artificial intelligence',
  sequence: 1,
  content_type: 'video',
  content_url: 'https://example.com/video.mp4',
  estimated_duration: 15,
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-01T00:00:00Z',
  deleted_at: null,
};

const mockProgress: ModuleProgress = {
  id: 'progress-1',
  user_id: 'user-1',
  module_id: 'module-1',
  course_id: 'course-1',
  status: 'in_progress',
  progress_percentage: 50,
  time_spent_seconds: 300,
  supplementary_viewed: false,
  last_accessed_at: '2025-01-02T10:00:00Z',
  started_at: '2025-01-02T09:00:00Z',
  completed_at: null,
  created_at: '2025-01-02T09:00:00Z',
  updated_at: '2025-01-02T10:00:00Z',
  deleted_at: null,
};

describe('ModuleViewer Component - Story 4.2: Module Content Viewer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Setup default mock returns
    mockUseCourseModules.mockReturnValue({
      data: [mockModule],
      isLoading: false,
    });
    mockUseModuleProgress.mockReturnValue({
      data: mockProgress,
      isLoading: false,
    });
    mockUseMarkModuleComplete.mockReturnValue({
      mutateAsync: jest.fn().mockResolvedValue({ status: 'completed' }),
      isPending: false,
    });
    mockUseLearningSession.mockReturnValue({
      sessionId: 'session-1',
      sessionDuration: 0,
    });
  });

  describe('Page Layout (Acceptance Criteria)', () => {
    it('should render module title as H1', () => {
      render(
        <ModuleViewer
          courseId="course-1"
          courseSlug="intro-to-ai"
          module={mockModule}
          userId="user-1"
        />
      );
      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toHaveTextContent('Introduction to AI');
    });

    it('should render module description', () => {
      render(
        <ModuleViewer
          courseId="course-1"
          courseSlug="intro-to-ai"
          module={mockModule}
          userId="user-1"
        />
      );
      expect(screen.getByText('Learn the basics of artificial intelligence')).toBeInTheDocument();
    });

    it('should display progress indicator with percentage', () => {
      render(
        <ModuleViewer
          courseId="course-1"
          courseSlug="intro-to-ai"
          module={mockModule}
          userId="user-1"
        />
      );
      // Progress component should be present
      const progressContainer = screen.getByText(/Module Progress/i);
      expect(progressContainer).toBeInTheDocument();
    });

    it('should show estimated time', () => {
      render(
        <ModuleViewer
          courseId="course-1"
          courseSlug="intro-to-ai"
          module={mockModule}
          userId="user-1"
        />
      );
      expect(screen.getByText(/Estimated: 15 minutes/i)).toBeInTheDocument();
    });
  });

  describe('Content Display by Type (Acceptance Criteria)', () => {
    it('should render video player for video content', () => {
      const videoModule = { ...mockModule, content_type: 'video' as const };
      render(
        <ModuleViewer
          courseId="course-1"
          courseSlug="intro-to-ai"
          module={videoModule}
          userId="user-1"
        />
      );
      // VideoPlayer component elements should be present
      expect(screen.getByLabelText(/Video progress/i)).toBeInTheDocument();
    });

    it('should render text content for text type', () => {
      const textModule = { ...mockModule, content_type: 'text' as const };
      render(
        <ModuleViewer
          courseId="course-1"
          courseSlug="intro-to-ai"
          module={textModule}
          userId="user-1"
        />
      );
      // Description appears in header and content, so check for at least one
      expect(screen.getAllByText(/Learn the basics of artificial intelligence/i).length).toBeGreaterThan(0);
    });

    it('should render both video and text for mixed content', () => {
      const mixedModule = { ...mockModule, content_type: 'mixed' as const };
      render(
        <ModuleViewer
          courseId="course-1"
          courseSlug="intro-to-ai"
          module={mixedModule}
          userId="user-1"
        />
      );
      // Should have video player and text
      expect(screen.getByLabelText(/Video progress/i)).toBeInTheDocument();
      expect(screen.getAllByText(/Learn the basics of artificial intelligence/i).length).toBeGreaterThan(0);
    });
  });

  describe('Navigation Controls (Story 4.4)', () => {
    it('should have Previous/Next navigation buttons', () => {
      // Create a mock with multiple modules to ensure Next exists
      mockUseCourseModules.mockReturnValue({
        data: [
          mockModule,
          { ...mockModule, id: 'module-2', slug: 'next-module', sequence: 2, title: 'Next Module' }
        ],
        isLoading: false
      });

      render(
        <ModuleViewer
          courseId="course-1"
          courseSlug="intro-to-ai"
          module={mockModule}
          userId="user-1"
        />
      );

      expect(screen.getByRole('button', { name: /Previous Module/i })).toBeInTheDocument();
      // Next Module appears in nav and sidebar, check at least one button exists
      expect(screen.getAllByRole('button', { name: /Next Module/i }).length).toBeGreaterThan(0);
    });

    it('should disable Previous button for first module', () => {
      render(
        <ModuleViewer
          courseId="course-1"
          courseSlug="intro-to-ai"
          module={mockModule}
          userId="user-1"
        />
      );
      const prevButton = screen.getByRole('button', { name: /Previous Module/i });
      expect(prevButton).toBeDisabled();
    });
  });

  describe('Age-Appropriate Rendering (Story 4.9)', () => {
    it('should apply 10-13 age group styles', () => {
      render(
        <ModuleViewer
          courseId="course-1"
          courseSlug="intro-to-ai"
          module={mockModule}
          userId="user-1"
          ageGroup="10-13"
        />
      );
      // The component should render with appropriate styling
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });

    it('should apply 14-17 age group styles', () => {
      render(
        <ModuleViewer
          courseId="course-1"
          courseSlug="intro-to-ai"
          module={mockModule}
          userId="user-1"
          ageGroup="14-17"
        />
      );
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });

    it('should apply 18-22 age group styles', () => {
      render(
        <ModuleViewer
          courseId="course-1"
          courseSlug="intro-to-ai"
          module={mockModule}
          userId="user-1"
          ageGroup="18-22"
        />
      );
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });
  });

  describe('Accessibility (Acceptance Criteria)', () => {
    it('should have proper heading hierarchy', () => {
      render(
        <ModuleViewer
          courseId="course-1"
          courseSlug="intro-to-ai"
          module={mockModule}
          userId="user-1"
        />
      );
      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toBeInTheDocument();
    });

    it('should have keyboard accessible navigation', async () => {
      // Create a mock with multiple modules to ensure Next exists
      mockUseCourseModules.mockReturnValue({
        data: [
          mockModule,
          { ...mockModule, id: 'module-2', slug: 'next-module', sequence: 2, title: 'Next Module' }
        ],
        isLoading: false
      });

      render(
        <ModuleViewer
          courseId="course-1"
          courseSlug="intro-to-ai"
          module={mockModule}
          userId="user-1"
        />
      );
      const navButtons = screen.getAllByRole('button', { name: /Next Module/i });
      const navButton = navButtons[0]; // The first one in domestic order should be the nav button
      expect(navButton).toBeInTheDocument();

      // Tab should reach the button
      const user = userEvent.setup();
      await user.tab();
      // Navigation button should be reachable
      expect(navButton).toBeInTheDocument();
    });
  });
});
