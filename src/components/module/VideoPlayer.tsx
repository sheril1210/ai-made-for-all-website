// Video Player with Progress Tracking (Epic 4, Story 4.3)

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { useProgressAutosave } from '@/hooks/useModuleProgress';
import { Play, Pause, Volume2, VolumeX, Maximize, Settings } from 'lucide-react';

export interface VideoPlayerProps {
  videoUrl: string;
  userId: string;
  moduleId: string;
  courseId: string;
  initialProgress?: number; // 0-100
  onProgressUpdate?: (percentage: number) => void;
  onComplete?: () => void;
  className?: string;
}

export function VideoPlayer({
  videoUrl,
  userId,
  moduleId,
  courseId,
  initialProgress = 0,
  onProgressUpdate,
  onComplete,
  className,
}: VideoPlayerProps) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isMuted, setIsMuted] = React.useState(false);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [volume, setVolume] = React.useState(1);
  const [playbackRate, setPlaybackRate] = React.useState(1);
  const [showControls, setShowControls] = React.useState(true);
  const [showResumeNotice, setShowResumeNotice] = React.useState(false);
  const [hasStarted, setHasStarted] = React.useState(false);

  const { updateProgress, isSaving, lastSaved } = useProgressAutosave({
    userId,
    moduleId,
    courseId,
    enabled: true,
    interval: 5000, // Save every 5 seconds
  });

  // Load initial progress and show resume notice
  React.useEffect(() => {
    if (videoRef.current && initialProgress > 0 && initialProgress < 90 && !hasStarted) {
      const resumeTime = (initialProgress / 100) * videoRef.current.duration;
      if (!isNaN(resumeTime) && resumeTime > 0) {
        setShowResumeNotice(true);
        videoRef.current.currentTime = resumeTime;
      }
    }
  }, [initialProgress, hasStarted]);

  // Update progress as video plays
  const handleTimeUpdate = React.useCallback(() => {
    if (!videoRef.current) return;

    const video = videoRef.current;
    const currentPercentage = (video.currentTime / video.duration) * 100;

    setCurrentTime(video.currentTime);

    // Update progress
    updateProgress(currentPercentage);

    if (onProgressUpdate) {
      onProgressUpdate(currentPercentage);
    }

    // Check for completion (90% threshold)
    if (currentPercentage >= 90 && onComplete) {
      onComplete();
    }
  }, [updateProgress, onProgressUpdate, onComplete]);

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;

    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
      setHasStarted(true);
      setShowResumeNotice(false);
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      setVolume(newVolume);
      setIsMuted(newVolume === 0);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const changePlaybackRate = (rate: number) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
      setPlaybackRate(rate);
    }
  };

  const toggleFullscreen = () => {
    if (!videoRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      videoRef.current.requestFullscreen();
    }
  };

  const formatTime = (seconds: number): string => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Keyboard shortcuts
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!videoRef.current) return;

      switch (e.key) {
        case ' ':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowRight':
          e.preventDefault();
          videoRef.current.currentTime += 5;
          break;
        case 'ArrowLeft':
          e.preventDefault();
          videoRef.current.currentTime -= 5;
          break;
        case 'm':
          e.preventDefault();
          toggleMute();
          break;
        case 'f':
          e.preventDefault();
          toggleFullscreen();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isMuted]);

  return (
    <div className={cn('relative w-full', className)}>
      {/* Resume Notice */}
      {showResumeNotice && (
        <div className="mb-4 flex items-center justify-between rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20">
          <div className="flex items-center gap-2">
            <span className="text-sm text-blue-700 dark:text-blue-300">
              Resume from {formatTime((initialProgress / 100) * duration)} where you left off
            </span>
          </div>
          <button
            onClick={() => setShowResumeNotice(false)}
            className="text-blue-700 hover:text-blue-900 dark:text-blue-300 dark:hover:text-blue-100"
            aria-label="Dismiss resume notice"
          >
            ×
          </button>
        </div>
      )}

      {/* Video Container */}
      <div
        className="relative overflow-hidden rounded-lg bg-black"
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => setShowControls(isPlaying ? false : true)}
      >
        <video
          ref={videoRef}
          className="aspect-video w-full"
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          src={videoUrl}
        >
          Your browser does not support the video tag.
        </video>

        {/* Controls Overlay */}
        <div
          className={cn(
            'absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 transition-opacity duration-200',
            showControls ? 'opacity-100' : 'opacity-0'
          )}
        >
          {/* Progress Bar */}
          <input
            type="range"
            min="0"
            max={duration || 0}
            value={currentTime}
            onChange={handleSeek}
            className="mb-2 w-full cursor-pointer"
            aria-label="Video progress"
          />

          {/* Control Buttons */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Play/Pause */}
              <button
                onClick={togglePlay}
                className="text-white hover:text-blue-400"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
              </button>

              {/* Volume */}
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleMute}
                  className="text-white hover:text-blue-400"
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="h-5 w-5" />
                  ) : (
                    <Volume2 className="h-5 w-5" />
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={handleVolumeChange}
                  className="w-20 cursor-pointer"
                  aria-label="Volume"
                />
              </div>

              {/* Time */}
              <span className="text-sm text-white">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-4">
              {/* Playback Speed */}
              <div className="relative">
                <select
                  value={playbackRate}
                  onChange={(e) => changePlaybackRate(parseFloat(e.target.value))}
                  className="cursor-pointer rounded bg-white/10 px-2 py-1 text-sm text-white hover:bg-white/20"
                  aria-label="Playback speed"
                >
                  <option value="0.5">0.5x</option>
                  <option value="1">1x</option>
                  <option value="1.25">1.25x</option>
                  <option value="1.5">1.5x</option>
                  <option value="2">2x</option>
                </select>
              </div>

              {/* Fullscreen */}
              <button
                onClick={toggleFullscreen}
                className="text-white hover:text-blue-400"
                aria-label="Fullscreen"
              >
                <Maximize className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Autosave Indicator */}
      <div className="mt-2 flex items-center justify-between text-sm text-neutral-600 dark:text-neutral-400">
        <div>
          Progress: {Math.round((currentTime / duration) * 100 || 0)}% watched
        </div>
        <div>
          {isSaving ? (
            <span className="text-blue-600">Saving...</span>
          ) : lastSaved ? (
            <span className="text-green-600">
              Saved {Math.floor((Date.now() - lastSaved.getTime()) / 1000)}s ago
            </span>
          ) : null}
        </div>
      </div>

      {/* Keyboard Shortcuts Help */}
      <div className="mt-4 rounded-lg bg-neutral-50 p-3 text-xs text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400">
        <strong>Keyboard Shortcuts:</strong> SPACE: Play/Pause | ← →: Skip 5s | M: Mute | F:
        Fullscreen
      </div>
    </div>
  );
}
