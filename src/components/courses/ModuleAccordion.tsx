// Module List with Progress (Epic 4, Story 4.10)
'use client'

import Link from 'next/link'
import React, { useState } from 'react'
import { Module, Enrollment, ModuleProgress } from '@/types/course'
import { ChevronDown, Play, Video, FileText, Lock, CheckCircle, Circle, ChevronRight, BookOpen, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'

interface ModuleAccordionProps {
    modules: Module[]
    isEnrolled: boolean
    enrollment: Enrollment | null
    courseSlug: string
    moduleProgress?: ModuleProgress[]
}

export function ModuleAccordion({ modules, isEnrolled, enrollment, courseSlug, moduleProgress = [] }: ModuleAccordionProps) {
    const [openModules, setOpenModules] = useState<string[]>([modules[0]?.id].filter(Boolean))

    const toggleModule = (id: string) => {
        setOpenModules(prev =>
            prev.includes(id) ? prev.filter(mId => mId !== id) : [...prev, id]
        )
    }

    // Helper to determine module status
    const getModuleStatus = (moduleId: string, index: number) => {
        const progress = moduleProgress.find(p => p.module_id === moduleId);
        const isLocked = !isEnrolled && index > 0; // Simple lock logic for now

        if (isLocked) return { status: 'locked', progress: 0 };
        if (progress?.status === 'completed') return { status: 'completed', progress: 100 };
        if (progress?.status === 'in_progress') return { status: 'in_progress', progress: progress.progress_percentage || 0 };
        return { status: 'not_started', progress: 0 };
    }

    return (
        <div className="space-y-10">
            <div className="flex items-center justify-between px-2">
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 flex items-center gap-3">
                    <span className="h-px w-8 bg-indigo-200"></span>
                    Course Curriculum
                </h2>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{modules.length} modules</span>
            </div>

            <div className="space-y-4">
                {modules.map((module, index) => {
                    const isOpen = openModules.includes(module.id)
                    const { status, progress } = getModuleStatus(module.id, index);
                    const locked = status === 'locked';

                    return (
                        <div
                            key={module.id}
                            className={cn(
                                "group rounded-3xl border transition-all overflow-hidden",
                                isOpen ? "bg-white border-indigo-100 shadow-xl" : "bg-white/50 border-slate-100 hover:border-slate-200"
                            )}
                        >
                            <button
                                onClick={() => toggleModule(module.id)}
                                className="w-full flex items-center justify-between p-6 sm:p-8 text-left focus:outline-none"
                            >
                                <div className="flex items-center gap-6 w-full">
                                    {/* Status Icon */}
                                    <div className={cn(
                                        "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-black transition-all",
                                        status === 'completed' ? "bg-green-100 text-green-600" :
                                            status === 'in_progress' ? "bg-indigo-100 text-indigo-600" :
                                                locked ? "bg-slate-100 text-slate-400" :
                                                    isOpen ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200 rotate-6" : "bg-slate-100 text-slate-400"
                                    )}>
                                        {status === 'completed' ? <CheckCircle size={24} className="fill-current" /> :
                                            status === 'in_progress' ? <Play size={20} className="ml-1 fill-current" /> :
                                                locked ? <Lock size={20} /> :
                                                    (index + 1).toString().padStart(2, '0')}
                                    </div>

                                    <div className="space-y-1 flex-1 min-w-0 pr-4">
                                        <div className="flex items-center justify-between gap-4">
                                            <h3 className={cn(
                                                "text-lg font-black tracking-tight transition-colors truncate",
                                                isOpen ? "text-slate-900" : "text-slate-500 group-hover:text-slate-700"
                                            )}>
                                                {module.title}
                                            </h3>
                                            {status === 'in_progress' && (
                                                <span className="text-xs font-bold text-indigo-600 whitespace-nowrap hidden sm:inline-block">
                                                    {progress}% Complete
                                                </span>
                                            )}
                                        </div>

                                        {/* Progress Bar for In Progress */}
                                        {status === 'in_progress' && (
                                            <div className="w-full max-w-xs pt-1">
                                                <Progress value={progress} className="h-1.5" />
                                            </div>
                                        )}

                                        {/* Meta Info */}
                                        {status !== 'in_progress' && (
                                            <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
                                                <div className="flex items-center gap-1.5">
                                                    <Clock size={12} className="text-indigo-400" />
                                                    <span>{module.estimated_duration} mins</span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    {module.content_type === 'video' ? <Video size={12} className="text-indigo-400" /> : <FileText size={12} className="text-indigo-400" />}
                                                    <span>{module.content_type}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className={cn(
                                    "flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 transition-all ml-4 shrink-0",
                                    isOpen ? "rotate-180 bg-indigo-50 text-indigo-600" : "text-slate-300"
                                )}>
                                    <ChevronDown size={20} />
                                </div>
                            </button>

                            <div className={cn(
                                "grid transition-all duration-300 ease-in-out px-8 sm:px-12",
                                isOpen ? "grid-rows-[1fr] pb-8 opacity-100" : "grid-rows-[0fr] pb-0 opacity-0"
                            )}>
                                <div className="overflow-hidden">
                                    <div className="h-px bg-slate-50 mb-6" />
                                    <div className="space-y-4">
                                        {/* Main Content Link */}
                                        <Link
                                            href={`/courses/${courseSlug}/modules/${module.slug}`}
                                            className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 hover:bg-indigo-50/50 transition-colors group/lesson cursor-pointer"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm border border-slate-100 group-hover/lesson:border-indigo-100 transition-all">
                                                    {status === 'completed' ? (
                                                        <CheckCircle size={14} className="text-green-500" />
                                                    ) : module.content_type === 'video' ? (
                                                        <Play size={14} className="text-indigo-600 ml-0.5" />
                                                    ) : (
                                                        <BookOpen size={14} className="text-indigo-600" />
                                                    )}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-bold text-slate-700 group-hover/lesson:text-indigo-700 transition-colors">
                                                        {status === 'completed' ? 'Review Module' : status === 'in_progress' ? 'Continue Learning' : 'Start Learning'}
                                                    </span>
                                                    <span className="text-xs text-slate-400 font-medium">
                                                        {module.content_type === 'mixed' ? 'Video & Text' : module.content_type}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                {locked ? (
                                                    <Lock size={14} className="text-slate-300" />
                                                ) : (
                                                    <div className="h-6 w-6 rounded-full bg-indigo-100 flex items-center justify-center opacity-0 group-hover/lesson:opacity-100 transition-opacity">
                                                        <ChevronRight size={14} className="text-indigo-600" />
                                                    </div>
                                                )}
                                            </div>
                                        </Link>
                                    </div>

                                    {locked && !isEnrolled && (
                                        <div className="mt-8 p-6 rounded-3xl bg-indigo-50 border border-indigo-100 flex flex-col items-center text-center space-y-3">
                                            <div className="h-12 w-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-indigo-600">
                                                <Lock size={20} />
                                            </div>
                                            <h4 className="text-sm font-black uppercase tracking-tight text-indigo-600">Module Content Locked</h4>
                                            <p className="text-xs font-bold text-indigo-400 italic">Enroll in the course to unlock access to all lessons, quizzes, and resources.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
