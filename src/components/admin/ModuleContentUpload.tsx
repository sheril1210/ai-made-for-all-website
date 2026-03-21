/**
 * Story 3.5: Content Upload
 * Premium Module Content Editor with video, text, and supplementary files.
 */

'use client';

import { useState, useEffect } from 'react';
// import { useRouter } from 'next/navigation';
import {
  Globe,
  Video,
  FileText,
  Plus,
  Trash2,
  Play,
  CheckCircle2,
  X,
  AlertCircle,
  Info,
  Loader2,
  File,
  Download,
  Replace
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { RichTextEditor } from '@/components/ui/RichTextEditor';
import {
  uploadVideo,
  uploadDocument,
  uploadCaption,
  formatFileSize,
  deleteFile,
  getSignedUrl
} from '@/lib/storage/upload';
import { updateModule } from '@/lib/db/modules';
import {
  getModuleFiles,
  addModuleFile,
  deleteModuleFile
} from '@/lib/db/module-files';
import type { Module, ModuleFile } from '@/types/course';
import { cn } from '@/lib/utils';
import { useUploadProgress } from '@/hooks/use-upload-progress';
import { useAuth } from '@/contexts/auth';
import { AccessibleModal } from '@/components/ui/AccessibleModal';
import { AccessibleVideoPlayer } from '@/components/video/AccessibleVideoPlayer';
// import { RegionalContentManager } from './RegionalContentManager';

interface ModuleContentUploadProps {
  courseId: string;
  module: Module;
  onUpdate?: () => void;
  defaultTab?: 'content' | 'files';
}

export function ModuleContentUpload({ courseId, module, onUpdate, defaultTab = 'content' }: ModuleContentUploadProps) {
  // Tabs
  const [activeTab, setActiveTab] = useState<'content' | 'files'>(defaultTab);

  // Video State
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const { progress, speed, eta, startTracking, stopTracking, updateProgress } = useUploadProgress();

  // Supplementary Files State
  const [files, setFiles] = useState<ModuleFile[]>([]);
  // const [isLoadingFiles, setIsLoadingFiles] = useState(false);

  // Text Content State
  const [textContent, setTextContent] = useState(module.description || '');
  const [isSavingText, setIsSavingText] = useState(false);
  const { user } = useAuth();

  // Preview State
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);

  useEffect(() => {
    loadFiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [module.id]);

  async function loadFiles() {
    // setIsLoadingFiles(true);
    const { data } = await getModuleFiles(module.id);
    setFiles(data || []);
    // setIsLoadingFiles(false);
  }

  const handleVideoUpload = async (file: File) => {
    setVideoFile(file);
    setIsUploadingVideo(true);
    setVideoError(null);
    startTracking(file.size);

    try {
      const result = await uploadVideo(
        file,
        courseId,
        module.id,
        (p: number) => updateProgress(Math.floor((p / 100) * file.size))
      );

      if (result.success) {
        const res = await updateModule({ id: module.id, content_url: result.url });
        if (!res.error) {
          if (onUpdate) onUpdate();
        } else {
          setVideoError(res.error.message || 'Failed to update module record');
          toast.error(res.error.message || 'Failed to link video to module');
        }
      } else {
        setVideoError(result.error || 'Upload failed');
        toast.error(result.error || 'Upload failed');
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Upload failed';
      setVideoError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsUploadingVideo(false);
      stopTracking();
      setVideoFile(null);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    const uploadedFiles = Array.from(e.target.files);

    for (const file of uploadedFiles) {
      const result = await uploadDocument(file, courseId, module.id);
      if (result.success) {
        await addModuleFile({
          module_id: module.id,
          file_name: file.name,
          file_url: result.url,
          file_size: file.size,
          file_type: file.type
        });
      }
    }
    loadFiles();
  };

  const handleDeleteFile = async (file: ModuleFile) => {
    if (!confirm('Are you sure you want to delete this file?')) return;
    await deleteModuleFile(file.id);
    await deleteFile('course-documents', file.file_url);
    loadFiles();
  };

  const handleSaveDescription = async () => {
    setIsSavingText(true);
    await updateModule({ id: module.id, description: textContent });
    setIsSavingText(false);
    if (onUpdate) onUpdate();
  };

  const handlePlayPreview = async () => {
    if (!module.content_url) return;

    setIsGeneratingPreview(true);
    try {
      const result = await getSignedUrl('course-videos', module.content_url);
      if (result.url) {
        setPreviewUrl(result.url);
        setIsPreviewOpen(true);
      } else {
        alert('Failed to generate preview URL: ' + result.error);
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Error generating preview';
      alert(errorMsg);
    } finally {
      setIsGeneratingPreview(false);
    }
  };

  const handleDownloadFile = async (file: ModuleFile) => {
    try {
      const result = await getSignedUrl('course-documents', file.file_url);
      if (result.url) {
        window.open(result.url, '_blank');
      } else {
        alert('Failed to generate download link: ' + result.error);
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Error downloading file';
      alert(errorMsg);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Navigation Tabs */}
      <div className="flex gap-1 border-b-2 border-slate-100 overflow-x-auto no-scrollbar">
        {[
          { id: 'content', label: 'Instructional Core', icon: Video },
          { id: 'files', label: 'Supplementary Attachments', icon: FileText },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "px-8 py-4 font-black uppercase tracking-widest text-[10px] whitespace-nowrap transition-all border-b-2 -mb-[2px] flex items-center gap-2",
              activeTab === tab.id
                ? "text-indigo-600 border-indigo-600 bg-indigo-50/30"
                : "text-slate-400 border-transparent hover:text-indigo-400 hover:border-slate-200"
            )}
          >
            <tab.icon size={14} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8">
        {activeTab === 'content' && (
          <div className="space-y-12">
            {/* Primary Video Section */}
            {(module.content_type === 'video' || module.content_type === 'mixed') && (
              <section className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tight flex items-center gap-3">
                      <Video className="text-indigo-600" />
                      Primary Video Content
                    </h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Central instructional medium for this module
                    </p>
                  </div>
                </div>

                {!module.content_url && !isUploadingVideo && (
                  <div
                    className="group relative border-4 border-dashed border-slate-200 rounded-3xl p-16 text-center hover:border-indigo-400 hover:bg-slate-50 transition-all cursor-pointer"
                    onClick={() => document.getElementById('video-upload')?.click()}
                  >
                    <input
                      type="file"
                      id="video-upload"
                      className="hidden"
                      accept="video/*"
                      onChange={(e) => e.target.files?.[0] && handleVideoUpload(e.target.files[0])}
                    />
                    <div className="space-y-4">
                      <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                        <Video size={40} className="text-slate-400 group-hover:text-indigo-600" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-lg font-black text-slate-900 uppercase italic tracking-tight">📹 Drag Video File Here</p>
                        <p className="text-xs font-bold text-slate-500">or click to browse local storage</p>
                      </div>
                      <div className="pt-4 flex items-center justify-center gap-6">
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-white px-3 py-1.5 rounded-full border border-slate-100 shadow-sm">
                          <CheckCircle2 size={12} className="text-emerald-500" />
                          MP4, MOV, AVI
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-white px-3 py-1.5 rounded-full border border-slate-100 shadow-sm">
                          <CheckCircle2 size={12} className="text-emerald-500" />
                          Max 500 MB
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {isUploadingVideo && (
                  <Card className="p-8 border-2 border-indigo-100 shadow-xl shadow-indigo-500/5 overflow-hidden relative">
                    <div className="absolute top-0 left-0 w-full h-1 bg-slate-100">
                      <div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: `${progress}%` }} />
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 animate-pulse">
                        <Video size={32} />
                      </div>
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <p className="font-black text-slate-900 uppercase italic tracking-tight truncate max-w-md">
                              {videoFile?.name}
                            </p>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                              {formatFileSize(Math.floor((progress / 100) * (videoFile?.size || 0)))} / {formatFileSize(videoFile?.size || 0)} ({progress}%)
                            </p>
                          </div>
                          <Button variant="ghost" className="h-10 w-10 p-0 rounded-xl hover:bg-rose-50 hover:text-rose-600 transition-colors" onClick={() => window.location.reload()}>
                            <X size={20} />
                          </Button>
                        </div>
                        <Progress value={progress} className="h-3 bg-slate-100" />
                        <div className="flex items-center justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest tabular-nums">
                          <span className="flex items-center gap-2">
                            <Loader2 size={12} className="animate-spin text-indigo-500" />
                            {eta} remaining
                          </span>
                          <span>{speed}</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                )}

                {module.content_url && !isUploadingVideo && (
                  <Card className="p-8 border-2 border-emerald-100 bg-emerald-50/10 overflow-hidden">
                    <div className="flex flex-col md:flex-row gap-8">
                      <div className="w-full md:w-64 aspect-video bg-slate-900 rounded-2xl flex flex-col items-center justify-center text-white space-y-3 relative group overflow-hidden border-2 border-slate-800 shadow-2xl">
                        <Play size={48} className="text-white fill-white transition-transform group-hover:scale-110" />
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Video Preview</p>

                        {/* Play Hover Overlay */}
                        <div className="absolute inset-0 bg-indigo-600/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Button
                            onClick={handlePlayPreview}
                            disabled={isGeneratingPreview}
                            className="h-12 px-6 bg-white text-indigo-600 font-black uppercase tracking-widest rounded-xl shadow-xl shadow-white/20 border-b-4 border-slate-200 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2"
                          >
                            {isGeneratingPreview ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              <Play size={16} className="fill-indigo-600" />
                            )}
                            Play Preview
                          </Button>
                        </div>
                      </div>

                      <div className="flex-1 space-y-6">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-emerald-600">
                            <CheckCircle2 size={16} />
                            <p className="text-sm font-black uppercase italic tracking-tight">Upload Complete</p>
                          </div>
                          <h4 className="text-lg font-black text-slate-900 uppercase italic tracking-tight truncate">
                            {module.content_url.split('/').pop()}
                          </h4>
                          <div className="pt-2 flex items-center gap-4">
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                              Duration: {module.estimated_duration || 0} mins
                            </div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                              Storage Path: {module.content_url}
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <Button
                            variant="outline"
                            onClick={() => document.getElementById('video-replace')?.click()}
                            className="h-12 px-6 border-2 border-slate-200 hover:border-indigo-600 hover:text-indigo-600 bg-white text-slate-900 font-black uppercase tracking-widest text-[10px] rounded-2xl transition-all flex items-center gap-2"
                          >
                            <Replace size={16} />
                            Replace Video
                          </Button>
                          <input
                            type="file"
                            id="video-replace"
                            className="hidden"
                            accept="video/*"
                            onChange={(e) => e.target.files?.[0] && handleVideoUpload(e.target.files[0])}
                          />
                        </div>
                      </div>
                    </div>
                  </Card>
                )}

                {videoError && (
                  <div className="p-4 bg-rose-50 border-2 border-rose-100 rounded-3xl flex items-start gap-4 text-rose-600 animate-in slide-in-from-top-2">
                    <div className="w-12 h-12 bg-rose-100 rounded-2xl flex items-center justify-center shrink-0">
                      <AlertCircle size={24} />
                    </div>
                    <div className="space-y-1 py-1">
                      <h5 className="text-sm font-black uppercase tracking-tight italic">Upload Violation Detected</h5>
                      <p className="text-xs font-bold opacity-80">{videoError}</p>
                      <div className="pt-2 flex gap-3">
                        <Button onClick={() => window.location.reload()} size="sm" className="h-8 px-4 bg-rose-600 hover:bg-rose-500 text-white font-black uppercase text-[9px] rounded-xl border-b-2 border-rose-800">
                          Try Again
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 px-4 text-rose-600 font-black uppercase text-[9px] rounded-xl hover:bg-rose-100" onClick={() => setVideoError(null)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="bg-slate-900 rounded-3xl p-6 flex items-center gap-4 border border-white/5 shadow-2xl">
                  <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400 shrink-0">
                    <Info size={18} />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-black text-white uppercase tracking-widest">Storage Protocol</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight leading-normal">
                      Video stored in <span className="text-indigo-400">course-videos</span> bucket (PRIVATE).
                      Access is restricted to enrolled users via signed tokens.
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Text Content Section */}
            <section className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tight flex items-center gap-3">
                    <FileText className="text-indigo-600" />
                    Theoretical Content
                  </h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Supplementary text, instructions, and theoretical frameworks
                  </p>
                </div>

                <Button
                  onClick={handleSaveDescription}
                  disabled={isSavingText}
                  className="h-10 px-6 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest text-[10px] rounded-xl shadow-lg shadow-indigo-500/10 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2"
                >
                  {isSavingText ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                  Save Blueprint
                </Button>
              </div>

              <div className="border-4 border-slate-100 rounded-3xl overflow-hidden focus-within:border-indigo-500/30 transition-all bg-white shadow-inner">
                <RichTextEditor
                  value={textContent}
                  onChange={setTextContent}
                  placeholder="Define the theoretical objectives and key concepts for this module..."
                />
              </div>
            </section>

            {/* Video Accessibility Section (Story 10.4) */}
            {(module.content_type === 'video' || module.content_type === 'mixed') && (
              <section className="space-y-6 pt-12 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tight flex items-center gap-3">
                      <Globe className="text-indigo-600" />
                      Video Accessibility
                    </h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Captions & transcripts for WCAG 2.1 AA compliance
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Captions Upload */}
                  <Card className="p-8 border-2 border-slate-100 rounded-3xl space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-black uppercase tracking-widest text-slate-900">Synchronized Captions</h4>
                      {module.caption_url && (
                        <div className="flex items-center gap-2 text-emerald-600 text-[10px] font-black uppercase">
                          <CheckCircle2 size={12} />
                          Active
                        </div>
                      )}
                    </div>
                    
                    <p className="text-[10px] font-bold text-slate-400 uppercase leading-snug">
                      Supply a .vtt or .srt file to enable closed captions in the video player. 
                      Stored at <code className="text-indigo-600 lowercase">course-videos/{courseId}/{module.id}/captions.vtt</code>
                    </p>

                    <div className="flex items-center gap-4 pt-2">
                       <Button
                        variant="outline"
                        onClick={() => document.getElementById('caption-upload')?.click()}
                        className="h-10 px-4 border-2 border-slate-200 hover:border-indigo-600 hover:text-indigo-600 bg-white font-black uppercase tracking-widest text-[9px] rounded-xl transition-all flex items-center gap-2"
                      >
                        <Plus size={14} />
                        {module.caption_url ? 'Replace Captions' : 'Upload Captions'}
                      </Button>
                      <input
                        type="file"
                        id="caption-upload"
                        className="hidden"
                        accept=".vtt,.srt"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const res = await uploadCaption(file, courseId, module.id);
                            if (res.success) {
                              // Auto-generate transcript from VTT if transcript is empty
                              let transcriptUpdate = {};
                              if (!module.transcript) {
                                try {
                                  const text = await file.text();
                                  const cleanTranscript = text
                                    .replace(/WEBVTT/g, '')
                                    .replace(/\d\d:\d\d:\d\d\.\d\d\d --> \d\d:\d\d:\d\d\.\d\d\d/g, '')
                                    .replace(/<\/?[^>]+(>|$)/g, "") // remove tags
                                    .replace(/\n{2,}/g, '\n')       // collapse newlines
                                    .trim();
                                  transcriptUpdate = { transcript: cleanTranscript };
                                } catch (e) {
                                  console.warn('Failed to parse transcript from VTT:', e);
                                }
                              }

                              const updateRes = await updateModule({ 
                                id: module.id, 
                                caption_url: res.url,
                                ...transcriptUpdate
                              });

                              if (updateRes.error) {
                                toast.error(updateRes.error.message || 'Failed to link captions in database');
                              } else {
                                toast.success('Captions uploaded and transcript synchronized!');
                                if (onUpdate) onUpdate();
                              }
                            } else {
                              toast.error(res.error || 'Failed to upload captions');
                            }
                          }
                        }}
                      />
                      <Button
                        variant="ghost"
                        className="h-10 px-4 text-slate-400 hover:text-indigo-600 font-black uppercase text-[9px] tracking-widest rounded-xl transition-all"
                        onClick={() => alert('AI Auto-generation coming soon (Story 10.4 extension)')}
                      >
                        Auto-Generate (AI)
                      </Button>
                    </div>
                  </Card>

                  {/* Transcript Editor */}
                  <Card className="p-8 border-2 border-slate-100 rounded-3xl space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-black uppercase tracking-widest text-slate-900">Searchable Transcript</h4>
                      <Button
                        onClick={async () => {
                          await updateModule({ id: module.id, transcript: module.transcript });
                          if (onUpdate) onUpdate();
                        }}
                        className="h-8 px-4 bg-slate-900 text-white font-black uppercase text-[9px] rounded-lg"
                      >
                        Save Transcript
                      </Button>
                      {module.caption_url && (
                        <Button
                          onClick={async () => {
                            // Fetch VTT content via signed URL
                            const { url } = await getSignedUrl('course-videos', module.caption_url || '');
                            if (!url) {
                              toast.error('Failed to access caption file');
                              return;
                            }
                            const response = await fetch(url);
                            const text = await response.text();
                            const cleanTranscript = text
                              .replace(/WEBVTT/g, '')
                              .replace(/\d\d:\d\d:\d\d\.\d\d\d --> \d\d:\d\d:\d\d\.\d\d\d/g, '')
                              .replace(/<\/?[^>]+(>|$)/g, "") // remove tags
                              .replace(/\n{2,}/g, '\n')       // collapse newlines
                              .trim();
                            await updateModule({ id: module.id, transcript: cleanTranscript });
                            if (onUpdate) onUpdate();
                            toast.success('Transcript regenerated from captions!');
                          }}
                          className="h-8 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase text-[9px] rounded-lg"
                        >
                          Regenerate from Captions
                        </Button>
                      )}
                    </div>

                    <p className="text-[10px] font-bold text-slate-400 uppercase leading-snug pb-2">
                      Full text version for accessibility and global search indexing. 
                    </p>

                    <div className="h-48 border-2 border-slate-100 rounded-2xl overflow-hidden shadow-inner">
                      <textarea
                        className="w-full h-full p-4 text-xs font-medium focus:outline-none resize-none custom-scrollbar"
                        placeholder="Paste or type video transcript here..."
                        defaultValue={module.transcript || ''}
                        onBlur={async (e) => {
                          if (e.target.value !== (module.transcript || '')) {
                            await updateModule({ id: module.id, transcript: e.target.value });
                            if (onUpdate) onUpdate();
                          }
                        }}
                      />
                    </div>
                  </Card>
                </div>
              </section>
            )}
          </div>
        )}

        {activeTab === 'files' && (
          <div className="space-y-12 h-full min-h-[500px]">
            <section className="space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-1">
                  <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tight flex items-center gap-3">
                    <FileText className="text-indigo-600" />
                    Supplementary Material
                  </h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    PDFs, Slide Decks, and Resource Documents
                  </p>
                </div>

                <Button
                  onClick={() => document.getElementById('doc-upload')?.click()}
                  className="h-14 px-8 bg-slate-900 hover:bg-slate-800 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-slate-900/20 border-b-4 border-slate-950 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-3"
                >
                  <Plus size={20} />
                  Transmit Files
                </Button>
                <input
                  type="file"
                  id="doc-upload"
                  className="hidden"
                  multiple
                  accept=".pdf,.doc,.docx,.txt,.vtt,.srt"
                  onChange={handleFileUpload}
                />
              </div>

              {files.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {files.map((file) => (
                    <Card key={file.id} className="p-6 border-2 border-slate-100 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5 transition-all group rounded-3xl overflow-hidden relative">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rotate-45 translate-x-12 -translate-y-12 opacity-50 transition-colors group-hover:bg-indigo-50" />

                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 transition-colors group-hover:bg-indigo-100 group-hover:text-indigo-600 shrink-0">
                          {file.file_type.includes('pdf') ? <FileText size={28} /> : <File size={28} />}
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <p className="font-black text-slate-900 uppercase italic tracking-tight truncate group-hover:text-indigo-600 transition-colors">
                            {file.file_name}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            <span className="flex items-center gap-1.5 bg-slate-100 px-2 py-0.5 rounded italic">
                              {formatFileSize(file.file_size)}
                            </span>
                            <span className="opacity-40">•</span>
                            <span>Uploaded {new Date(file.created_at).toLocaleDateString()}</span>
                          </div>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter pt-2 truncate opacity-60">
                            Storage: {file.file_url}
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 pt-6 border-t border-slate-100 flex items-center justify-between">
                        <Button
                          variant="ghost"
                          onClick={() => handleDownloadFile(file)}
                          className="h-10 px-4 text-slate-400 hover:text-indigo-600 font-black uppercase text-[10px] tracking-widest rounded-xl transition-all flex items-center gap-2"
                        >
                          <Download size={14} />
                          Download
                        </Button>
                        <Button
                          onClick={() => handleDeleteFile(file)}
                          variant="ghost"
                          className="h-10 px-4 text-slate-400 hover:text-rose-600 font-black uppercase text-[10px] tracking-widest rounded-xl transition-all flex items-center gap-2"
                        >
                          <Trash2 size={14} />
                          Delete
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="border-4 border-dashed border-slate-100 rounded-3xl p-20 text-center space-y-4">
                  <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto text-slate-200">
                    <FileText size={40} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-lg font-black text-slate-900 uppercase italic tracking-tight">No Supplementary Data</p>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">This module currently lacks additional instructional resources</p>
                  </div>
                </div>
              )}

              <div className="bg-emerald-50 border-2 border-emerald-100 rounded-3xl p-6 flex items-start gap-4">
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 shrink-0">
                  <Info size={18} />
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-emerald-900 uppercase tracking-widest">Enrollee Visibility</p>
                  <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-tight leading-normal max-w-2xl">
                    Supplementary files are synchronized with user progress. Once a module is unlocked, learners can securely
                    access these resources through their individual dashboard interfaces.
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

      </div>

      {/* Video Preview Modal */}
      <AccessibleModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        title={`Preview: ${module.title}`}
        className="max-w-4xl p-0 overflow-hidden bg-slate-950 border-0"
      >
        {previewUrl && (
          <div className="aspect-video bg-black">
            <AccessibleVideoPlayer
              videoUrl={previewUrl}
              captionUrl={module.caption_url || undefined}
              transcriptText={module.transcript || undefined}
              userId={user?.id || ''}
              moduleId={module.id}
              courseId={courseId}
              enableTracking={false}
              title={module.title}
              className="rounded-none border-0"
            />
          </div>
        )}
      </AccessibleModal>
    </div>
  );
}
