'use client';

import React, { useRef, useState, useEffect, useId, useCallback } from 'react';
import { useAccessibility, AccessibilitySettings } from '@/contexts/AccessibilityContext';
import { cn } from '@/lib/utils';
import { useProgressAutosave } from '@/hooks/useModuleProgress';
import { AutosaveIndicator } from '@/components/ui/AutosaveIndicator';
import { supabase } from '@/lib/supabase/client';
import { X, Search, Settings, FileText, Play, Pause, ChevronDown, ChevronUp, Captions } from 'lucide-react';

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
      if (!isMounted) return;
      
      if (!videoUrl) {
        if (isMounted) {
          setIsLoading(false);
          setError('No video content available for this module.');
        }
        return;
      }

      setIsLoading(true);
      setError(null);

      // Resolve Video
      try {
        if (videoUrl.startsWith('http') || videoUrl.startsWith('blob:')) {
          if (isMounted) setResolvedVideoUrl(videoUrl);
        } else {
          // Attempt resolution from course-videos bucket
          const { data, error: storageError } = await supabase.storage
            .from('course-videos')
            .createSignedUrl(videoUrl, 3600);
          
          if (storageError) throw storageError;
          if (isMounted && data?.signedUrl) setResolvedVideoUrl(data.signedUrl);
        }
      } catch (e: any) {
        console.error('Video Resolve Error:', e);
        // Fallback or detailed error
        if (isMounted) setError(`Failed to load video: ${e.message || 'Access denied'}`);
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
                // Ensure it's valid VTT
                const blob = new Blob([text], { type: 'text/vtt' });
                activeCaptionBlobUrl = URL.createObjectURL(blob);
                if (isMounted) setResolvedCaptionUrl(activeCaptionBlobUrl);
              } else {
                console.warn('Caption fetch failed with status:', response.status);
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
  }, [settings.captionsEnabled, resolvedCaptionUrl]);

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
      <style dangerouslySetInnerHTML={{
        __html: `
          #player-container-${containerId} video::cue {
            background-color: var(--cue-bg);
            color: var(--cue-color);
            font-size: var(--cue-font-size);
            font-family: inherit;
          }
        `
      }} />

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
      <div className="relative group bg-slate-900 rounded-3xl overflow-hidden border-4 border-slate-100 shadow-2xl min-h-[200px] flex items-center justify-center">
        {isLoading ? (
          <div className="flex flex-col items-center gap-4 text-white p-12">
            <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
            <p className="text-xs font-black uppercase tracking-widest text-white/50">Loading Video Content...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-4 text-white p-12 text-center">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mb-2">
              <X size={32} />
            </div>
            <p className="text-sm font-bold">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-indigo-600 rounded-full text-xs font-black uppercase tracking-widest hover:bg-indigo-700 transition"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              id={playerId}
              crossOrigin="anonymous"
              className="w-full h-auto cursor-pointer"
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onClick={togglePlay}
              aria-label="Video content"
              src={resolvedVideoUrl || ''}
              playsInline
            >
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

            {/* Big Play Button Overlay */}
            {!isPlaying && (
              <div 
                className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors cursor-pointer"
                onClick={togglePlay}
              >
                <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border-2 border-white/30 text-white scale-90 group-hover:scale-100 transition-all shadow-2xl">
                  <Play size={32} fill="white" />
                </div>
              </div>
            )}
          </>
        )}


        {/* Custom Overlay Controls (Legacy - mostly replaced by bottom bar) */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          {/* We keep the big play button and other overlays here */}
        </div>
      </div>


      {/* Primary Video Controls */}
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="flex flex-wrap gap-2 items-center">
          <button
            onClick={togglePlay}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 flex items-center gap-2 min-h-[44px] shadow-lg shadow-primary/20 transition-all active:scale-95"
            aria-label={isPlaying ? 'Pause video' : 'Play video'}
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" /> Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" /> Play
              </>
            )}
          </button>

          {(transcriptUrl || transcriptText) && (
            <button
              onClick={loadTranscript}
              className="px-4 py-2 bg-secondary text-secondary-foreground rounded-full hover:bg-secondary/90 flex items-center gap-2 min-h-[44px] transition-all"
              aria-expanded={showTranscript}
              aria-controls={`transcript-${containerId}`}
            >
              <FileText className="w-4 h-4" />
              {showTranscript ? 'Hide' : 'View'} Transcript
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* CC Toggle and Settings (Always visible for compliance - disabled if no captions) */}
          <button
            onClick={() => updateSettings({ captionsEnabled: !settings.captionsEnabled })}
            className={cn(
              "px-4 py-2 rounded-full flex items-center gap-2 min-h-[44px] transition-all border-2",
              !resolvedCaptionUrl && "opacity-50 grayscale cursor-not-allowed",
              settings.captionsEnabled && resolvedCaptionUrl
                ? "bg-indigo-600 border-indigo-600 text-white shadow-md" 
                : "bg-background border-slate-200 text-slate-600 hover:border-indigo-300"
            )}
            title={!captionUrl ? 'Captions were not provided for this module' : !resolvedCaptionUrl ? 'Failed to resolve caption source' : settings.captionsEnabled ? 'Disable Captions' : 'Enable Captions'}
            aria-pressed={settings.captionsEnabled}
            disabled={!resolvedCaptionUrl}
          >
            <Captions className="w-4 h-4" />
            <span className="text-xs font-black uppercase tracking-widest">
              {!captionUrl ? 'No CC' : !resolvedCaptionUrl ? 'Error' : settings.captionsEnabled ? 'Captions ON' : 'Captions OFF'}
            </span>
          </button>

          <div className="relative">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={cn(
                "p-2 rounded-full border-2 transition-all min-h-[44px] min-w-[44px] flex items-center justify-center",
                !resolvedCaptionUrl && "opacity-50 grayscale cursor-not-allowed",
                showSettings ? "bg-slate-100 border-slate-300" : "bg-background border-slate-200 hover:border-indigo-300"
              )}
              title={!resolvedCaptionUrl ? 'No captions available' : 'Caption Visual Settings'}
              aria-expanded={showSettings}
              disabled={!resolvedCaptionUrl}
            >
              <Settings className="w-5 h-5 text-slate-600" />
            </button>

                {/* Caption Settings Popover */}
                {showSettings && (
                  <div className="absolute bottom-full right-0 mb-4 bg-background border-2 rounded-2xl shadow-2xl p-6 w-72 z-40 animate-in fade-in slide-in-from-bottom-4 ring-1 ring-black/5">
                    <div className="flex justify-between items-center mb-6">
                      <h4 className="font-black text-xs uppercase tracking-widest text-slate-900">Custom Display</h4>
                      <button 
                        onClick={() => setShowSettings(false)}
                        className="text-slate-400 hover:text-slate-900 transition-colors"
                        aria-label="Close settings"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    {/* ... Settings Content remains inside popover ... */}
                    <div className="space-y-6 text-xs">
                      <div>
                        <label className="block mb-2 font-bold text-slate-500 uppercase tracking-tighter">Size</label>
                        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                          {['small', 'medium', 'large'].map((size) => (
                            <button
                              key={size}
                              onClick={() => updateCaptionSetting('captionFontSize', size)}
                              className={cn(
                                "flex-1 px-2 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                settings.captionFontSize === size ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
                              )}
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block mb-2 font-bold text-slate-500 uppercase tracking-tighter">Color</label>
                        <div className="flex gap-1">
                          {['white', 'yellow', 'black'].map((color) => (
                            <button
                              key={color}
                              onClick={() => updateCaptionSetting('captionTextColor', color)}
                              className={cn(
                                "flex-1 px-2 py-1.5 rounded-lg border-2 capitalize font-bold",
                                settings.captionTextColor === color ? "border-indigo-600 bg-indigo-50 text-indigo-600" : "border-slate-100 hover:border-slate-200"
                              )}
                            >
                              {color}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block mb-2 font-bold text-slate-500 uppercase tracking-tighter">Background</label>
                        <div className="flex gap-1">
                          {['black', 'gray', 'transparent'].map((bg) => (
                            <button
                              key={bg}
                              onClick={() => updateCaptionSetting('captionBackgroundColor', bg)}
                              className={cn(
                                "flex-1 px-2 py-1.5 rounded-lg border-2 capitalize font-bold",
                                settings.captionBackgroundColor === bg ? "border-indigo-600 bg-indigo-50 text-indigo-600" : "border-slate-100 hover:border-slate-200"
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
            </div>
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
              <Search className="absolute left-2 top-1.5 w-4 h-4 text-muted-foreground" />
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
