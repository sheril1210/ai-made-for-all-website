'use client';

import React, { useRef, useState } from 'react';
import { useAccessibility } from '@/contexts/AccessibilityContext';
import { cn } from '@/lib/utils';

/**
 * Accessible Video Player with Caption Support (Story 10.4)
 * Implements WCAG 2.1 AA Level 1.2.2 (Captions for prerecorded audio-video)
 */

interface AccessibleVideoPlayerProps {
  videoUrl: string;
  captionUrl?: string;
  transcriptUrl?: string;
  title: string;
  className?: string;
}

export function AccessibleVideoPlayer({
  videoUrl,
  captionUrl,
  transcriptUrl,
  title,
  className,
}: AccessibleVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { settings } = useAccessibility();
  const [showTranscript, setShowTranscript] = useState(false);
  const [transcript, setTranscript] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);

  const captionStyles = {
    fontSize:
      settings.captionFontSize === 'small' ? '14px' : settings.captionFontSize === 'large' ? '20px' : '16px',
    color: settings.captionTextColor === 'white' ? '#FFFFFF' : settings.captionTextColor === 'yellow' ? '#FFFF00' : '#000000',
    backgroundColor:
      settings.captionBackgroundColor === 'black'
        ? 'rgba(0, 0, 0, 0.8)'
        : settings.captionBackgroundColor === 'gray'
        ? 'rgba(128, 128, 128, 0.8)'
        : 'transparent',
  };

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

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

  return (
    <div className={cn('space-y-4', className)}>
      <div className="relative rounded-lg overflow-hidden bg-black">
        <video
          ref={videoRef}
          controls
          className="w-full"
          aria-label={title}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        >
          <source src={videoUrl} type="video/mp4" />
          {captionUrl ? (
            <track
              kind="captions"
              src={captionUrl}
              srcLang="en"
              label="English"
              default={settings.captionsEnabled}
            />
          ) : (
            <p className="text-white p-4">Your browser doesn't support HTML5 video.</p>
          )}
        </video>

        {!captionUrl && (
          <div className="absolute top-4 left-4 bg-yellow-500 text-black px-3 py-2 rounded text-sm flex items-center gap-2">
            <span aria-hidden="true">⚠️</span>
            <span>Captions not available for this video</span>
          </div>
        )}
      </div>

      {/* Video Controls */}
      <div className="flex gap-2 items-center">
        <button
          onClick={handlePlayPause}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 min-h-[44px] min-w-[44px]"
          aria-label={isPlaying ? 'Pause video' : 'Play video'}
        >
          {isPlaying ? 'Pause' : 'Play'}
        </button>

        {transcriptUrl && (
          <button
            onClick={loadTranscript}
            className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/90 min-h-[44px]"
            aria-expanded={showTranscript}
            aria-controls="video-transcript"
          >
            {showTranscript ? 'Hide' : 'View'} Transcript
          </button>
        )}
      </div>

      {/* Transcript Panel */}
      {showTranscript && (
        <div
          id="video-transcript"
          className="p-4 bg-muted rounded-lg border"
          role="region"
          aria-label="Video transcript"
        >
          <h3 className="text-lg font-semibold mb-2">Transcript</h3>
          {transcript ? (
            <div className="prose prose-sm max-w-none">
              <p className="whitespace-pre-wrap">{transcript}</p>
            </div>
          ) : (
            <p className="text-muted-foreground">Loading transcript...</p>
          )}
        </div>
      )}

      {/* Caption Settings Info */}
      {captionUrl && (
        <div className="text-sm text-muted-foreground">
          <p>
            Caption settings can be customized in{' '}
            <a href="/settings/accessibility" className="text-primary underline hover:no-underline">
              Accessibility Settings
            </a>
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Caption File Upload Component (for admin use)
 */
interface CaptionUploadProps {
  onUpload: (file: File) => void;
}

export function CaptionUpload({ onUpload }: CaptionUploadProps) {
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
    <div className="space-y-4">
      <div>
        <label htmlFor="caption-file" className="block text-sm font-medium mb-2">
          Upload Caption File
        </label>
        <input
          type="file"
          id="caption-file"
          accept=".vtt,.srt"
          onChange={handleFileChange}
          className="w-full p-2 border rounded min-h-[44px]"
          aria-describedby="caption-help"
        />
        <p id="caption-help" className="text-sm text-muted-foreground mt-1">
          Supported formats: WebVTT (.vtt) or SubRip (.srt)
        </p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {file && (
        <div className="flex items-center gap-3">
          <p className="text-sm">Selected: {file.name}</p>
          <button
            onClick={handleUpload}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 min-h-[44px]"
          >
            Upload Caption
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Example WebVTT Caption File Format
 *
 * WEBVTT
 *
 * 00:00:00.000 --> 00:00:05.000
 * Welcome to this course on artificial intelligence.
 *
 * 00:00:05.000 --> 00:00:10.000
 * Today we'll be learning about machine learning fundamentals.
 */
