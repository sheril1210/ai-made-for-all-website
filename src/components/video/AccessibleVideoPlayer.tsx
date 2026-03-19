'use client';

import React, { useRef, useState, useEffect, useId, useCallback } from 'react';
import { useAccessibility, AccessibilitySettings } from '@/contexts/AccessibilityContext';
import { cn } from '@/lib/utils';
import { useProgressAutosave } from '@/hooks/useModuleProgress';
import { AutosaveIndicator } from '@/components/ui/AutosaveIndicator';
import { supabase } from '@/lib/supabase/client';
import { X, Search, Settings, FileText, Play, Pause, ChevronDown, ChevronUp } from 'lucide-react';

/**
 * Accessible Video Player with Caption Support (Story 10.4)
 * Implements WCAG 2.1 AA Level 1.2.2 (Captions for prerecorded audio-video)
 */

interface AccessibleVideoPlayerProps {
  videoUrl: string;
  captionUrl?: string;
  transcriptUrl?: string; // Optional URL to .txt or .json transcript
  transcriptText?: string; // Direct transcript content
  userId: string;
  moduleId: string;
  courseId: string;
  initialProgress?: number; // 0-100
  onProgressUpdate?: (percentage: number) => void;
  onComplete?: () => void;
  enableTracking?: boolean;
  title: string;
  className?: string;
}

export function AccessibleVideoPlayer({
  videoUrl,
  captionUrl,
  transcriptUrl,
  transcriptText,
  userId,
  moduleId,
  courseId,
  initialProgress = 0,
  onProgressUpdate,
  onComplete,
  enableTracking = true,
  title,
  className,
}: AccessibleVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerId = useId().replace(/:/g, '');
  const playerId = `video-player-${containerId}`;
  const { settings, updateSettings, isSyncing } = useAccessibility();
  const [showTranscript, setShowTranscript] = useState(false);
  // 1. Progress Tracking & Session Hooks
  const { updateProgress: saveProgress, isSaving, lastSaved, error: saveError } = useProgressAutosave({
    userId,
    moduleId,
    courseId,
    enabled: enableTracking,
    interval: 5000,
  });

  const [transcript, setTranscript] = useState<string>(transcriptText || '');
  const [isPlaying, setIsPlaying] = useState(false);
  const [resolvedVideoUrl, setResolvedVideoUrl] = useState<string | null>(null);
  const [resolvedCaptionUrl, setResolvedCaptionUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [showResumeNotice, setShowResumeNotice] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // 1. URL Resolution Effect
  useEffect(() => {
    let activeCaptionBlobUrl: string | null = null;
    let isMounted = true;

    async function resolveUrls() {
      if (isMounted) {
        setIsLoading(true);
        setError(null);
      }

      // Resolve Video
      if (videoUrl) {
        if (videoUrl.startsWith('http') || videoUrl.startsWith('blob:')) {
          if (isMounted) setResolvedVideoUrl(videoUrl);
        } else {
          try {
            const { data } = await supabase.storage
              .from('course-videos')
              .createSignedUrl(videoUrl, 3600);
            if (isMounted && data?.signedUrl) setResolvedVideoUrl(data.signedUrl);
          } catch (e) {
            console.error('Video Resolve Error:', e);
            if (isMounted) setError('Failed to resolve video content');
          }
        }
      }

      // Resolve Caption (and handle CORS via Blob)
      if (captionUrl) {
        if (captionUrl.startsWith('data:') || captionUrl.startsWith('blob:')) {
          if (isMounted) setResolvedCaptionUrl(captionUrl);
        } else {
          try {
            let fetchUrl = captionUrl;
            if (!captionUrl.startsWith('http')) {
              const { data } = await supabase.storage
                .from('course-videos')
                .createSignedUrl(captionUrl, 3600);
              if (data?.signedUrl) fetchUrl = data.signedUrl;
            }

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
            console.error('Caption Resolve Error:', e);
          }
        }
      }

      if (isMounted) setIsLoading(false);
    }

    resolveUrls();

    return () => {
      isMounted = false;
      if (activeCaptionBlobUrl) URL.revokeObjectURL(activeCaptionBlobUrl);
    };
  }, [videoUrl, captionUrl]);

  // Synchronize captions enabled state with video track
  useEffect(() => {
    if (videoRef.current && videoRef.current.textTracks.length > 0) {
      videoRef.current.textTracks[0].mode = settings.captionsEnabled ? 'showing' : 'hidden';
    }
  }, [settings.captionsEnabled]);

  // Handle video metadata loaded
  const handleLoadedMetadata = useCallback(() => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      if (initialProgress > 0 && initialProgress < 100) {
        const seekTime = (initialProgress / 100) * videoRef.current.duration;
        videoRef.current.currentTime = seekTime;
        setCurrentTime(seekTime);
        setShowResumeNotice(true);
      }
    }
  }, [initialProgress]);

  // Handle time updates for progress tracking
  const handleTimeUpdate = useCallback(() => {
    if (videoRef.current) {
      const newCurrentTime = videoRef.current.currentTime;
      setCurrentTime(newCurrentTime);

      const progressPercentage = (newCurrentTime / duration) * 100;

      if (enableTracking) {
        saveProgress(progressPercentage);
      }

      if (onProgressUpdate) {
        onProgressUpdate(progressPercentage);
      }

      if (newCurrentTime >= duration && duration > 0 && !hasCompleted) {
        setHasCompleted(true);
        if (onComplete) {
          onComplete();
        }
        if (enableTracking) {
          saveProgress(100); // Ensure 100% is saved on completion
        }
      }
    }
  }, [duration, enableTracking, saveProgress, onProgressUpdate, onComplete, hasCompleted]);

  const togglePlay = useCallback(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
        if (!hasStarted) {
          setHasStarted(true);
        }
      }
      setIsPlaying(!isPlaying);
    }
  }, [isPlaying, hasStarted]);

  const loadTranscript = async () => {
    if (transcriptUrl && !transcript) {
      try {
        const response = await fetch(transcriptUrl);
        const text = await response.text();
        setTranscript(text);
      } catch (error) {
        console.error('Failed to load transcript:', error);
      }
    }
    setShowTranscript(!showTranscript);
  };

  const updateCaptionSetting = (key: keyof AccessibilitySettings, value: any) => {
    updateSettings({ [key]: value });
  };

  // Helper to format time for display
  const formatTime = (seconds: number): string => {
    if (isNaN(seconds) || seconds < 0) return '00:00';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Map settings to CSS variables for ::cue styling
  const captionVars = {
    '--cue-font-size':
      settings.captionFontSize === 'small' ? '14px' : settings.captionFontSize === 'large' ? '20px' : '16px',
    '--cue-color': settings.captionTextColor === 'white' ? '#FFFFFF' : settings.captionTextColor === 'yellow' ? '#FFFF00' : '#000000',
    '--cue-bg':
      settings.captionBackgroundColor === 'black'
        ? 'rgba(0, 0, 0, 0.8)'
        : settings.captionBackgroundColor === 'gray'
        ? 'rgba(128, 128, 128, 0.8)'
        : 'transparent',
    '--cue-position': settings.captionPosition === 'top' ? '10%' : '90%',
  } as React.CSSProperties;

  return (
    <div className={cn('space-y-4', className)} id={`player-container-${containerId}`} style={captionVars}>
      <style jsx global>{`
        #player-container-${containerId} video::cue {
          background-color: var(--cue-bg);
          color: var(--cue-color);
          font-size: var(--cue-font-size);
          font-family: inherit;
        }
      `}</style>

      {/* Resume Notice */}
      {showResumeNotice && (
        <div className="mb-4 flex items-center justify-between rounded-lg bg-indigo-50 p-4 border border-indigo-100">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-indigo-900 uppercase tracking-tight">
              Resume from {formatTime((initialProgress / 100) * duration)} where you left off
            </span>
          </div>
          <button
            onClick={() => setShowResumeNotice(false)}
            className="text-indigo-400 hover:text-indigo-600 transition-colors"
            aria-label="Dismiss resume notice"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Video Container */}
      <div className="relative group bg-slate-900 rounded-3xl overflow-hidden border-4 border-slate-100 shadow-2xl">
        <video
          ref={videoRef}
          id={playerId}
          crossOrigin="anonymous"
          className="w-full aspect-video cursor-pointer"
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onClick={togglePlay}
          aria-label="Video content"
        >
          <source src={resolvedVideoUrl || ''} type="video/mp4" />
          {resolvedCaptionUrl && (
            <track
              kind="captions"
              src={resolvedCaptionUrl}
              srcLang="en"
              label="English"
              default={settings.captionsEnabled}
            />
          )}
        </video>


        {/* Custom Overlay Controls (accessible via keyboard/mouse) */}
        <div className="absolute bottom-12 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
          <button
            onClick={() => updateSettings({ captionsEnabled: !settings.captionsEnabled })}
            className={cn(
              "p-2 rounded-full transition-colors",
              settings.captionsEnabled ? "bg-primary text-primary-foreground" : "bg-black/60 text-white hover:bg-black/80"
            )}
            title={settings.captionsEnabled ? 'Disable Captions' : 'Enable Captions'}
            aria-pressed={settings.captionsEnabled}
          >
            <CCIcon className="w-5 h-5" />
          </button>
          
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 bg-black/60 text-white rounded-full hover:bg-black/80 transition-colors"
            title="Caption Settings"
            aria-expanded={showSettings}
          >
            <SettingsIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Caption Settings Menu */}
        {showSettings && (
          <div className="absolute bottom-24 right-4 bg-background border rounded-lg shadow-xl p-4 w-64 z-30 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-semibold text-sm">Caption Settings</h4>
              <button 
                onClick={() => setShowSettings(false)}
                className="text-muted-foreground hover:text-foreground"
                aria-label="Close settings"
              >
                ×
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block mb-1 font-medium">Font Size</label>
                <div className="flex gap-1">
                  {['small', 'medium', 'large'].map((size) => (
                    <button
                      key={size}
                      onClick={() => updateCaptionSetting('captionFontSize', size)}
                      className={cn(
                        "flex-1 px-2 py-1 rounded border",
                        settings.captionFontSize === size ? "bg-primary text-primary-foreground border-primary" : "hover:bg-muted"
                      )}
                    >
                      {size.charAt(0).toUpperCase() + size.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block mb-1 font-medium">Text Color</label>
                <div className="flex gap-1">
                  {['white', 'yellow', 'black'].map((color) => (
                    <button
                      key={color}
                      onClick={() => updateCaptionSetting('captionTextColor', color)}
                      className={cn(
                        "flex-1 px-2 py-1 rounded border capitalize",
                        settings.captionTextColor === color ? "bg-primary text-primary-foreground border-primary" : "hover:bg-muted"
                      )}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block mb-1 font-medium">Background</label>
                <div className="flex gap-1">
                  {['black', 'gray', 'transparent'].map((bg) => (
                    <button
                      key={bg}
                      onClick={() => updateCaptionSetting('captionBackgroundColor', bg)}
                      className={cn(
                        "flex-1 px-2 py-1 rounded border capitalize",
                        settings.captionBackgroundColor === bg ? "bg-primary text-primary-foreground border-primary" : "hover:bg-muted"
                      )}
                    >
                      {bg}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Primary Video Controls */}
      <div className="flex flex-wrap gap-2 items-center">
        <button
          onClick={togglePlay}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 flex items-center gap-2 min-h-[44px]"
          aria-label={isPlaying ? 'Pause video' : 'Play video'}
        >
          {isPlaying ? (
            <><PauseIcon className="w-4 h-4" /> Pause</>
          ) : (
            <><PlayIcon className="w-4 h-4" /> Play</>
          )}
        </button>

        {(transcriptUrl || transcriptText) && (
          <button
            onClick={loadTranscript}
            className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/90 flex items-center gap-2 min-h-[44px]"
            aria-expanded={showTranscript}
            aria-controls={`transcript-${containerId}`}
          >
            <TranscriptIcon className="w-4 h-4" />
            {showTranscript ? 'Hide' : 'View'} Transcript
          </button>
        )}
      </div>

      {/* Transcript Panel */}
      {showTranscript && (
        <div
          id={`transcript-${containerId}`}
          className="p-6 bg-muted rounded-lg border space-y-4 animate-in fade-in"
          role="region"
          aria-label="Video transcript"
        >
          <div className="flex justify-between items-center border-b pb-2">
            <h3 className="text-lg font-semibold">Transcript</h3>
            <div className="relative w-48 lg:w-64">
              <input
                type="text"
                placeholder="Search transcript..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1 text-sm border rounded bg-background"
                aria-label="Search within transcript"
              />
              <SearchIcon className="absolute left-2 top-1.5 w-4 h-4 text-muted-foreground" />
            </div>
          </div>
          
          {transcript ? (
            <div className="prose prose-sm max-w-none max-h-96 overflow-y-auto pr-2 custom-scrollbar">
              {searchQuery ? (
                <HighlightedText text={transcript} highlight={searchQuery} />
              ) : (
                <div dangerouslySetInnerHTML={{ __html: transcript }} />
              )}
            </div>
          ) : (
            <p className="text-muted-foreground animate-pulse">Loading transcript...</p>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Helper to highlight search matches in transcript
 */
function HighlightedText({ text, highlight }: { text: string; highlight: string }) {
  if (!highlight.trim()) return <div dangerouslySetInnerHTML={{ __html: text }} />;
  
  const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
  return (
    <p className="whitespace-pre-wrap">
      {parts.map((part, i) => 
        part.toLowerCase() === highlight.toLowerCase() ? (
          <mark key={i} className="bg-yellow-200 text-black px-0.5 rounded">{part}</mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </p>
  );
}

// Icons
const CCIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M7 8V16M7 12H11M17 8V16M17 12H21" stroke="none" />
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M7 10a2 2 0 0 1 2-2h1" />
    <path d="M7 14a2 2 0 0 0 2 2h1" />
    <path d="M14 10a2 2 0 0 1 2-2h1" />
    <path d="M14 14a2 2 0 0 0 2 2h1" />
  </svg>
);

const SettingsIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const PlayIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);

const PauseIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="6" y="4" width="4" height="16" />
    <rect x="14" y="4" width="4" height="16" />
  </svg>
);

const TranscriptIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </svg>
);

const SearchIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

/**
 * Caption File Upload Component (for admin use)
 */
interface CaptionUploadProps {
  onUpload: (file: File) => void;
  isAutoGenerating?: boolean;
  onAutoGenerate?: () => void;
}

export function CaptionUpload({ onUpload, isAutoGenerating, onAutoGenerate }: CaptionUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const extension = selectedFile.name.split('.').pop()?.toLowerCase();
      if (extension !== 'vtt' && extension !== 'srt') {
        setError('Only .vtt or .srt caption files are supported');
        setFile(null);
        return;
      }
      setError('');
      setFile(selectedFile);
    }
  };

  const handleUpload = () => {
    if (file) {
      onUpload(file);
      setFile(null);
    }
  };

  return (
    <div className="space-y-4 p-4 border rounded-lg bg-card">
      <div className="flex justify-between items-start">
        <h4 className="font-medium text-sm">Video Captions & Transcript</h4>
        {onAutoGenerate && (
          <button
            onClick={onAutoGenerate}
            disabled={isAutoGenerating}
            className="text-xs px-2 py-1 bg-secondary text-secondary-foreground rounded hover:bg-secondary/80 disabled:opacity-50"
          >
            {isAutoGenerating ? 'Generating...' : 'Auto-generate (AI)'}
          </button>
        )}
      </div>

      <div>
        <label htmlFor="caption-file" className="block text-xs font-medium mb-2">
          Upload Caption File (.vtt, .srt)
        </label>
        <div className="flex gap-2">
          <input
            type="file"
            id="caption-file"
            accept=".vtt,.srt"
            onChange={handleFileChange}
            className="flex-1 text-xs p-1.5 border rounded"
            aria-describedby="caption-help"
          />
          {file && (
            <button
              onClick={handleUpload}
              className="px-3 py-1 bg-primary text-primary-foreground text-xs rounded hover:bg-primary/90"
            >
              Upload
            </button>
          )}
        </div>
        <p id="caption-help" className="text-[10px] text-muted-foreground mt-1">
          Supported formats: WebVTT (.vtt) or SubRip (.srt)
        </p>
      </div>

      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
