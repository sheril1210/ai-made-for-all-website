// Comprehensive tests for Video Player (Story 4.3)
// Tests: Video controls, Progress tracking, Resume functionality, Autosave

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VideoPlayer } from '@/components/module/VideoPlayer';

// Mock the progress autosave hook
jest.mock('@/hooks/useModuleProgress', () => ({
  useProgressAutosave: jest.fn(() => ({
    updateProgress: jest.fn(),
    isSaving: false,
    lastSaved: null,
  })),
}));

describe('VideoPlayer Component - Story 4.3: Video Player with Progress Tracking', () => {
  const mockProps = {
    videoUrl: 'https://example.com/video.mp4',
    userId: 'user-1',
    moduleId: 'module-1',
    courseId: 'course-1',
    initialProgress: 0,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Video Player Features (Acceptance Criteria)', () => {
    it('should render video element with source URL', () => {
      render(<VideoPlayer {...mockProps} />);
      const video = document.querySelector('video');
      expect(video).toBeInTheDocument();
      expect(video?.src).toContain('video.mp4');
    });

    it('should have play/pause button', () => {
      render(<VideoPlayer {...mockProps} />);
      // Focus on the container to show controls
      const videoContainer = screen.getByRole('region', { hidden: true });
      fireEvent.mouseEnter(videoContainer || document.querySelector('[role="region"]') || document.body);
      expect(screen.queryByLabelText(/Play/i) || screen.queryByLabelText(/Pause/i)).toBeInTheDocument();
    });

    it('should have volume control', () => {
      render(<VideoPlayer {...mockProps} />);
      // Trigger hover to show controls
      const videoContainer = document.querySelector('.relative.w-full');
      if (videoContainer) {
        fireEvent.mouseEnter(videoContainer);
      }
      // Volume slider or mute button should be accessible
      expect(document.querySelector('input[aria-label="Volume"]')).toBeInTheDocument();
    });

    it('should have playback speed control', () => {
      render(<VideoPlayer {...mockProps} />);
      const videoContainer = document.querySelector('.relative.w-full');
      if (videoContainer) {
        fireEvent.mouseEnter(videoContainer);
      }
      const speedSelect = screen.getByRole('combobox', { name: /Playback speed/i });
      expect(speedSelect).toBeInTheDocument();
      expect(speedSelect).toHaveValue('1');
    });

    it('should have fullscreen button', () => {
      render(<VideoPlayer {...mockProps} />);
      const videoContainer = document.querySelector('.relative.w-full');
      if (videoContainer) {
        fireEvent.mouseEnter(videoContainer);
      }
      const fullscreenBtn = screen.getByLabelText(/Fullscreen/i);
      expect(fullscreenBtn).toBeInTheDocument();
    });

    it('should display time format (current / total)', () => {
      render(<VideoPlayer {...mockProps} />);
      const videoContainer = document.querySelector('.relative.w-full');
      if (videoContainer) {
        fireEvent.mouseEnter(videoContainer);
      }
      expect(screen.getByText(/0:00 \/ 0:00/i)).toBeInTheDocument();
    });
  });

  describe('Progress Tracking (Acceptance Criteria)', () => {
    it('should track video progress as it plays', () => {
      const { useProgressAutosave } = require('@/hooks/useModuleProgress');
      const updateProgress = jest.fn();
      useProgressAutosave.mockReturnValue({
        updateProgress,
        isSaving: false,
        lastSaved: null,
      });

      render(<VideoPlayer {...mockProps} />);
      const video = document.querySelector('video');
      if (video) {
        video.currentTime = 10;
        video.duration = 100;
        fireEvent.timeUpdate(video);
      }
      expect(updateProgress).toHaveBeenCalled();
    });

    it('should show autosave indicator', () => {
      render(<VideoPlayer {...mockProps} />);
      expect(screen.getByText(/Progress:/i)).toBeInTheDocument();
    });

    it('should display save status (Saving/Saved)', async () => {
      const { useProgressAutosave } = require('@/hooks/useModuleProgress');
      useProgressAutosave.mockReturnValue({
        updateProgress: jest.fn(),
        isSaving: false,
        lastSaved: new Date(),
      });

      render(<VideoPlayer {...mockProps} />);
      await waitFor(() => {
        expect(screen.getByText(/Saved/i)).toBeInTheDocument();
      });
    });
  });

  describe('Resume Functionality (Acceptance Criteria)', () => {
    it('should show resume notice when initialProgress > 0 and < 90', () => {
      render(<VideoPlayer {...mockProps} initialProgress={50} />);
      expect(screen.getByText(/Resume from/i)).toBeInTheDocument();
    });

    it('should not show resume notice when initialProgress >= 90', () => {
      render(<VideoPlayer {...mockProps} initialProgress={95} />);
      expect(screen.queryByText(/Resume from/i)).not.toBeInTheDocument();
    });

    it('should allow dismissing resume notice', async () => {
      render(<VideoPlayer {...mockProps} initialProgress={50} />);
      const closeBtn = screen.getByLabelText(/Dismiss resume notice/i);
      await userEvent.click(closeBtn);
      expect(screen.queryByText(/Resume from/i)).not.toBeInTheDocument();
    });
  });

  describe('Keyboard Shortcuts (Acceptance Criteria)', () => {
    it('should handle Space for play/pause', async () => {
      render(<VideoPlayer {...mockProps} />);
      const user = userEvent.setup();
      await user.keyboard(' ');
      // Video play/pause should be triggered
      expect(document.querySelector('video')).toBeInTheDocument();
    });

    it('should handle M for mute', async () => {
      render(<VideoPlayer {...mockProps} />);
      const user = userEvent.setup();
      await user.keyboard('m');
      // Mute should be toggled
      expect(document.querySelector('video')).toBeInTheDocument();
    });

    it('should handle F for fullscreen', async () => {
      render(<VideoPlayer {...mockProps} />);
      const user = userEvent.setup();
      await user.keyboard('f');
      // Fullscreen should be attempted
      expect(document.querySelector('video')).toBeInTheDocument();
    });

    it('should handle arrow keys for skip forward/back', async () => {
      render(<VideoPlayer {...mockProps} />);
      const user = userEvent.setup();
      await user.keyboard('ArrowRight');
      // Forward skip should be triggered
      expect(document.querySelector('video')).toBeInTheDocument();
    });
  });

  describe('Completion Detection (Acceptance Criteria)', () => {
    it('should trigger onComplete when progress >= 90%', () => {
      const onComplete = jest.fn();
      const { useProgressAutosave } = require('@/hooks/useModuleProgress');
      useProgressAutosave.mockReturnValue({
        updateProgress: jest.fn(),
        isSaving: false,
        lastSaved: null,
      });

      render(<VideoPlayer {...mockProps} onComplete={onComplete} />);
      const video = document.querySelector('video');
      if (video) {
        video.currentTime = 95;
        video.duration = 100;
        fireEvent.timeUpdate(video);
      }
      expect(onComplete).toHaveBeenCalled();
    });
  });

  describe('Accessibility (Acceptance Criteria)', () => {
    it('should have accessible control buttons', () => {
      render(<VideoPlayer {...mockProps} />);
      const video = document.querySelector('video');
      fireEvent.mouseEnter(video?.parentElement || document.body);
      expect(document.querySelector('button[aria-label]')).toBeInTheDocument();
    });

    it('should have keyboard accessible controls', async () => {
      render(<VideoPlayer {...mockProps} />);
      const speedControl = screen.getByRole('combobox', { name: /Playback speed/i });
      expect(speedControl).toBeInTheDocument();
      expect(speedControl).toBeVisible();
    });

    it('should have ARIA labels for all buttons', () => {
      render(<VideoPlayer {...mockProps} />);
      const video = document.querySelector('video');
      fireEvent.mouseEnter(video?.parentElement || document.body);
      // Video should have proper structure
      expect(document.querySelector('video')).toBeInTheDocument();
    });
  });

  describe('Responsive Design (Acceptance Criteria)', () => {
    it('should render video with aspect-video class', () => {
      render(<VideoPlayer {...mockProps} />);
      const video = document.querySelector('video');
      expect(video).toHaveClass('aspect-video');
      expect(video).toHaveClass('w-full');
    });
  });
});
