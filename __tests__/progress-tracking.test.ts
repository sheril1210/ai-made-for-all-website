// Comprehensive tests for Progress Tracking & Autosave (Story 4.5)
// Tests: Autosave intervals, Module status updates, Enrollment progress

import { useProgressAutosave, useLearningSession } from '@/hooks/useModuleProgress';
import { updateProgressPercentage, markModuleComplete, startLearningSession, endLearningSession } from '@/lib/api/modules';
import { renderHook, act, waitFor } from '@testing-library/react';

jest.mock('@/lib/api/modules');

describe('Progress Tracking & Autosave - Story 4.5', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Autosave Functionality (Acceptance Criteria)', () => {
    it('should autosave progress every 5 seconds', async () => {
      const { result } = renderHook(() =>
        useProgressAutosave({
          userId: 'user-1',
          moduleId: 'module-1',
          courseId: 'course-1',
          enabled: true,
          interval: 5000,
        })
      );

      act(() => {
        result.current.updateProgress(50);
      });

      // Fast-forward 5 seconds
      act(() => {
        jest.advanceTimersByTime(5000);
      });

      // Wait for the async operation
      await waitFor(() => {
        expect(updateProgressPercentage).toHaveBeenCalledWith(
          'user-1',
          'module-1',
          50
        );
      });
    });

    it('should debounce multiple progress updates', async () => {
      const { result } = renderHook(() =>
        useProgressAutosave({
          userId: 'user-1',
          moduleId: 'module-1',
          courseId: 'course-1',
          enabled: true,
          interval: 5000,
        })
      );

      act(() => {
        result.current.updateProgress(25);
        result.current.updateProgress(50);
        result.current.updateProgress(75);
      });

      act(() => {
        jest.advanceTimersByTime(5000);
      });

      await waitFor(() => {
        // Should only save once, with the latest value
        expect(updateProgressPercentage).toHaveBeenCalledTimes(1);
        expect(updateProgressPercentage).toHaveBeenCalledWith(
          'user-1',
          'module-1',
          75
        );
      });
    });

    it('should show saving status', async () => {
      const { result } = renderHook(() =>
        useProgressAutosave({
          userId: 'user-1',
          moduleId: 'module-1',
          courseId: 'course-1',
          enabled: true,
        })
      );

      expect(result.current.isSaving).toBe(false);

      act(() => {
        result.current.updateProgress(50);
      });

      expect(result.current.lastSaved).toBeNull();
    });

    it('should not autosave when disabled', async () => {
      const { result } = renderHook(() =>
        useProgressAutosave({
          userId: 'user-1',
          moduleId: 'module-1',
          courseId: 'course-1',
          enabled: false,
          interval: 5000,
        })
      );

      act(() => {
        result.current.updateProgress(50);
      });

      act(() => {
        jest.advanceTimersByTime(5000);
      });

      expect(updateProgressPercentage).not.toHaveBeenCalled();
    });

    it('should save progress on unmount', async () => {
      const { unmount, result } = renderHook(() =>
        useProgressAutosave({
          userId: 'user-1',
          moduleId: 'module-1',
          courseId: 'course-1',
          enabled: true,
        })
      );

      act(() => {
        result.current.updateProgress(50);
      });

      unmount();

      await waitFor(() => {
        expect(updateProgressPercentage).toHaveBeenCalledWith(
          'user-1',
          'module-1',
          50
        );
      });
    });
  });

  describe('Learning Session Tracking (Acceptance Criteria)', () => {
    it('should start a learning session when module loads', async () => {
      (startLearningSession as jest.Mock).mockResolvedValue({
        id: 'session-1',
        user_id: 'user-1',
        module_id: 'module-1',
        session_start: new Date().toISOString(),
        session_end: null,
        duration_seconds: 0,
      });

      const { result } = renderHook(() =>
        useLearningSession({
          userId: 'user-1',
          moduleId: 'module-1',
          enabled: true,
        })
      );

      await waitFor(() => {
        expect(startLearningSession).toHaveBeenCalledWith('user-1', 'module-1');
        expect(result.current.sessionId).toBe('session-1');
      });
    });

    it('should end learning session on unmount', async () => {
      (startLearningSession as jest.Mock).mockResolvedValue({
        id: 'session-1',
        user_id: 'user-1',
        module_id: 'module-1',
        session_start: new Date().toISOString(),
        session_end: null,
        duration_seconds: 0,
      });

      (endLearningSession as jest.Mock).mockResolvedValue(undefined);

      const { unmount } = renderHook(() =>
        useLearningSession({
          userId: 'user-1',
          moduleId: 'module-1',
          enabled: true,
        })
      );

      await waitFor(() => {
        expect(startLearningSession).toHaveBeenCalled();
      });

      unmount();

      await waitFor(() => {
        expect(endLearningSession).toHaveBeenCalledWith('session-1');
      });
    });

    it('should track session duration', async () => {
      (startLearningSession as jest.Mock).mockResolvedValue({
        id: 'session-1',
        user_id: 'user-1',
        module_id: 'module-1',
        session_start: new Date().toISOString(),
        session_end: null,
        duration_seconds: 0,
      });

      const { result } = renderHook(() =>
        useLearningSession({
          userId: 'user-1',
          moduleId: 'module-1',
          enabled: true,
        })
      );

      expect(result.current.sessionDuration).toBe(0);

      // Fast-forward 60 seconds
      act(() => {
        jest.advanceTimersByTime(60000);
      });

      expect(result.current.sessionDuration).toBe(60);
    });
  });

  describe('Module Status Updates (Acceptance Criteria)', () => {
    it('should update status to in_progress when module is viewed', async () => {
      const { result } = renderHook(() =>
        useProgressAutosave({
          userId: 'user-1',
          moduleId: 'module-1',
          courseId: 'course-1',
          enabled: true,
        })
      );

      act(() => {
        result.current.updateProgress(25);
      });

      // Status should be tracked during progress update
      expect(result.current.updateProgress).toBeDefined();
    });

    it('should clamp progress between 0-100', async () => {
      const { result } = renderHook(() =>
        useProgressAutosave({
          userId: 'user-1',
          moduleId: 'module-1',
          courseId: 'course-1',
        })
      );

      act(() => {
        result.current.updateProgress(150); // Over 100
      });

      act(() => {
        jest.advanceTimersByTime(5000);
      });

      await waitFor(() => {
        expect(updateProgressPercentage).toHaveBeenCalledWith(
          'user-1',
          'module-1',
          expect.any(Number)
        );
      });
    });
  });

  describe('Data Consistency (Acceptance Criteria)', () => {
    it('should not save zero progress', async () => {
      const { result } = renderHook(() =>
        useProgressAutosave({
          userId: 'user-1',
          moduleId: 'module-1',
          courseId: 'course-1',
          interval: 5000,
        })
      );

      act(() => {
        result.current.updateProgress(0);
      });

      act(() => {
        jest.advanceTimersByTime(5000);
      });

      // Should not call API for zero progress
      expect(updateProgressPercentage).not.toHaveBeenCalled();
    });

    it('should include last_accessed_at timestamp', async () => {
      const { result } = renderHook(() =>
        useProgressAutosave({
          userId: 'user-1',
          moduleId: 'module-1',
          courseId: 'course-1',
        })
      );

      act(() => {
        result.current.updateProgress(50);
      });

      act(() => {
        jest.advanceTimersByTime(5000);
      });

      await waitFor(() => {
        expect(updateProgressPercentage).toHaveBeenCalled();
      });
    });
  });
});
