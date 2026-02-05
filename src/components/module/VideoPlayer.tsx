// Video Player with Progress Tracking (Epic 4, Story 4.3)

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { useProgressAutosave } from '@/hooks/useModuleProgress';
import { AutosaveIndicator } from '@/components/ui/AutosaveIndicator';
import { Play, Pause, Volume2, VolumeX, Maximize, Settings, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';

export interface VideoPlayerProps {
  videoUrl: string;
  captionUrl?: string;
  userId: string;
  moduleId: string;
  courseId: string;
  initialProgress?: number; // 0-100
  onProgressUpdate?: (percentage: number) => void;
  onComplete?: () => void;
  enableTracking?: boolean;
  className?: string;
}

export function VideoPlayer({
  videoUrl,
  captionUrl,
  userId,
  moduleId,
  courseId,
  initialProgress = 0,
  onProgressUpdate,
  onComplete,
  enableTracking = true,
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
  const [hasCompleted, setHasCompleted] = React.useState(false);
  const [resolvedUrl, setResolvedUrl] = React.useState<string | null>(null);
  const [resolvedCaptionUrl, setResolvedCaptionUrl] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [captionsEnabled, setCaptionsEnabled] = React.useState(false);
  const [supportsPiP, setSupportsPiP] = React.useState(false);

  // Check for feature support
  React.useEffect(() => {
    setSupportsPiP(!!document.pictureInPictureEnabled);
  }, []);

  const { updateProgress, isSaving, lastSaved, error: saveError } = useProgressAutosave({
    userId,
    moduleId,
    courseId,
    enabled: enableTracking,
    interval: 5000, // Save every 5 seconds
  });

  // Resolve video and caption URLs
  // Resolve video and caption URLs
  React.useEffect(() => {
    let activeCaptionBlobUrl: string | null = null;
    let isMounted = true;

    async function resolveUrls() {
      if (isMounted) {
        setIsLoading(true);
        setError(null);
      }

      // 1. Resolve Video URL
      if (!videoUrl) {
        if (isMounted) {
          setError('No video URL provided');
          setIsLoading(false);
        }
        return;
      }

      if (videoUrl.startsWith('http') || videoUrl.startsWith('blob:')) {
        if (isMounted) setResolvedUrl(videoUrl);
      } else {
        try {
          const { data, error: signedError } = await supabase.storage
            .from('course-videos')
            .createSignedUrl(videoUrl, 3600);

          if (signedError) {
            const { data: publicData } = supabase.storage
              .from('course-videos')
              .getPublicUrl(videoUrl);

            if (publicData?.publicUrl) {
              if (isMounted) setResolvedUrl(publicData.publicUrl);
            } else throw signedError;
          } else {
            if (isMounted) setResolvedUrl(data.signedUrl);
          }
        } catch (err) {
          console.error('Error resolving video URL:', err);
          if (isMounted) setError('Failed to load video');
        }
      }

      // 2. Resolve Caption URL (Fetch & Blob Strategy)
      if (captionUrl) {
        if (captionUrl.startsWith('data:') || captionUrl.startsWith('blob:')) {
          if (isMounted) setResolvedCaptionUrl(captionUrl);
        } else {
          try {
            let fetchUrl = captionUrl;
            // Get signed URL if needed
            if (!captionUrl.startsWith('http')) {
              const { data } = await supabase.storage
                .from('course-documents')
                .createSignedUrl(captionUrl, 3600);
              if (data?.signedUrl) fetchUrl = data.signedUrl;
            }

            // Fetch content and create Blob to bypass CORS
            if (fetchUrl && fetchUrl.startsWith('http')) {
              const response = await fetch(fetchUrl);
              if (response.ok) {
                const text = await response.text();
                const blob = new Blob([text], { type: 'text/vtt' });
                activeCaptionBlobUrl = URL.createObjectURL(blob);
                if (isMounted) setResolvedCaptionUrl(activeCaptionBlobUrl);
              }
            }
          } catch (e) {
            console.error('Caption Fetch Error:', e);
          }
        }
      }

      if (isMounted) setIsLoading(false);
    }

    resolveUrls();

    return () => {
      isMounted = false;
      if (activeCaptionBlobUrl) {
        URL.revokeObjectURL(activeCaptionBlobUrl);
      }
    };
  }, [videoUrl, captionUrl]);

  // Effect removed: Resume logic moved to handleLoadedMetadata avoid race conditions with duration


  // Update progress as video plays
  const handleTimeUpdate = React.useCallback(() => {
    if (!videoRef.current) return;

    const video = videoRef.current;

    // Guard against zero/NaN duration (prevents 100% / Infinity bug)
    if (!video.duration || isNaN(video.duration) || video.duration === 0) return;

    const currentPercentage = (video.currentTime / video.duration) * 100;

    setCurrentTime(video.currentTime);

    // Update progress
    updateProgress(currentPercentage);

    if (onProgressUpdate) {
      onProgressUpdate(currentPercentage);
    }

    // Check for completion (90% threshold)
    if (currentPercentage >= 90 && !hasCompleted && onComplete) {
      setHasCompleted(true);
      onComplete();
    }
  }, [updateProgress, onProgressUpdate, onComplete, hasCompleted]);

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      const videoDuration = videoRef.current.duration;
      setDuration(videoDuration);

      // Resume logic: Seek to saved position if available and not yet started
      // We allow resuming if progress > 0 and < 99 (allow re-watching end)
      if (initialProgress > 0 && initialProgress < 99 && !hasStarted) {
        const resumeTime = (initialProgress / 100) * videoDuration;
        if (!isNaN(resumeTime) && resumeTime > 0) {
          videoRef.current.currentTime = resumeTime;
          setCurrentTime(resumeTime);
          setShowResumeNotice(true);
        }
      }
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

  const togglePictureInPicture = async () => {
    if (!videoRef.current) return;

    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await videoRef.current.requestPictureInPicture();
      }
    } catch (err) {
      console.error('Failed to toggle Picture-in-Picture:', err);
    }
  };

  const toggleCaptions = () => {
    if (!captionUrl) {
      // Option: Show toast 'No captions available'
      return;
    }
    const newEnabledState = !captionsEnabled;
    setCaptionsEnabled(newEnabledState);
    if (videoRef.current && videoRef.current.textTracks[0]) {
      videoRef.current.textTracks[0].mode = newEnabledState ? 'showing' : 'hidden';
    }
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
        // 0-9 keys to jump to percentage
        default:
          if (e.key >= '0' && e.key <= '9') {
            e.preventDefault();
            const percent = parseInt(e.key) * 10;
            const time = (percent / 100) * (videoRef.current.duration || 0);
            videoRef.current.currentTime = time;
          }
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
        {isLoading ? (
          <div className="flex aspect-video w-full items-center justify-center bg-black">
            <div className="text-center">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-500" />
              <p className="mt-2 text-sm text-neutral-400">Loading video...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex aspect-video w-full items-center justify-center bg-black px-4">
            <div className="text-center">
              <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
              <p className="mt-2 text-sm text-red-400">{error}</p>
            </div>
          </div>
        ) : (
          <video
            ref={videoRef}
            className="aspect-video w-full"
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            src={resolvedUrl || ''}
          >
            {captionUrl && (
              <track
                kind="captions"
                src={resolvedCaptionUrl || ''}
                srcLang="en"
                label="English"
                default={false}
              />
            )}
            Your browser does not support the video tag.
          </video>
        )}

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
          {/* Control Buttons - Wireframe Order: Play/Pause | Volume | Speed | CC | PiP | Fullscreen | Time */}
          <div className="flex items-center gap-4">

            {/* Play/Pause */}
            <button
              onClick={togglePlay}
              className="text-white hover:text-blue-400 focus:outline-none"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
            </button>

            {/* Volume */}
            <div className="flex items-center gap-2 group">
              <button
                onClick={toggleMute}
                className="text-white hover:text-blue-400 focus:outline-none"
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
                className="w-0 overflow-hidden transition-all duration-300 group-hover:w-20 cursor-pointer accent-blue-500"
                aria-label="Volume"
              />
            </div>

            {/* Playback Speed */}
            <div className="relative group">
              <Settings className="h-5 w-5 text-white cursor-pointer hover:text-blue-400" />
              <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-black/90 p-2 rounded hidden group-hover:block min-w-[60px]">
                {[0.5, 1, 1.25, 1.5, 2].map((rate) => (
                  <button
                    key={rate}
                    onClick={() => changePlaybackRate(rate)}
                    className={cn(
                      "block w-full text-center text-xs py-1 hover:text-blue-400",
                      playbackRate === rate ? "text-blue-400 font-bold" : "text-white"
                    )}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>

            {/* Spacer */}
            <div className="flex-1" />

            {/* Captions */}
            <button
              onClick={toggleCaptions}
              disabled={!captionUrl}
              className={cn(
                "font-bold text-xs rounded border px-1 transition-colors",
                !captionUrl && "opacity-50 cursor-not-allowed text-neutral-400 border-neutral-400",
                captionUrl && captionsEnabled ? "text-blue-400 border-blue-400" : captionUrl && "text-white border-white hover:text-blue-400 hover:border-blue-400"
              )}
              title={captionUrl ? "Captions" : "No captions available"}
            >
              CC
            </button>

            {/* Picture-in-Picture */}
            {supportsPiP && (
              <button
                onClick={togglePictureInPicture}
                className="text-white hover:text-blue-400 focus:outline-none"
                title="Picture-in-Picture"
              >
                <span className="text-xs font-bold border rounded px-1">PiP</span>
              </button>
            )}


            {/* Fullscreen */}
            <button
              onClick={toggleFullscreen}
              className="text-white hover:text-blue-400 focus:outline-none"
              aria-label="Fullscreen"
            >
              <Maximize className="h-5 w-5" />
            </button>

            {/* Time */}
            <span className="text-sm font-mono text-white min-w-[100px] text-right">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>

          </div>
        </div>
      </div>

      {/* Autosave Indicator */}
      <div className="mt-2 flex items-center justify-between text-sm text-neutral-600 dark:text-neutral-400">
        <div>
          Progress: {Math.round((currentTime / duration) * 100 || 0)}% watched
        </div>
        <div>
          <AutosaveIndicator isSaving={isSaving} lastSaved={lastSaved} error={saveError} />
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
