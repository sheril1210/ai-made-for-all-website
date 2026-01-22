'use client'

import { cn } from '@/lib/utils'
import { CheckCircle2, Circle, Lock, PlayCircle, ClipboardCheck } from 'lucide-react'
import Link from 'next/link'
import { Module, ModuleProgress } from '@/types/course'
import { Assessment } from '@/types/assessment'

interface ModuleSidebarProps {
    courseTitle: string
    courseSlug: string
    modules: Module[]
    assessments?: Assessment[]
    progress: ModuleProgress[]
    currentModuleId: string
    className?: string
}

export function ModuleSidebar({
    courseTitle,
    courseSlug,
    modules,
    assessments = [],
    progress,
    currentModuleId,
    className
}: ModuleSidebarProps) {
    // Calculate total progress
    const completedCount = progress.filter(p => p.status === 'completed').length
    const totalModules = modules.length
    const progressPercentage = totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0

    return (
        <div className={cn("w-full md:w-80 border-r border-slate-200 bg-white h-full flex flex-col", className)}>
            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                <Link href={`/courses/${courseSlug}`} className="group block mb-4">
                    <h2 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-1 group-hover:text-indigo-600 transition-colors">Course</h2>
                    <h1 className="text-lg font-bold text-slate-900 leading-tight group-hover:text-indigo-700 transition-colors line-clamp-2">{courseTitle}</h1>
                </Link>

                {/* Progress Bar */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold text-slate-500">
                        <span>Progress</span>
                        <span>{progressPercentage}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-indigo-600 transition-all duration-500 ease-out rounded-full"
                            style={{ width: `${progressPercentage}%` }}
                        />
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium text-right">
                        {completedCount} of {totalModules} modules
                    </p>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {modules.map((module, index) => {
                    const modProgress = progress.find(p => p.module_id === module.id)
                    const isCompleted = modProgress?.status === 'completed'
                    const isActive = module.id === currentModuleId

                    // Determine if locked
                    // Locked if previous module is not completed (except first one)
                    let isLocked = false
                    let previousModuleName = ""
                    if (index > 0) {
                        const prevModule = modules[index - 1]
                        previousModuleName = prevModule.title
                        const prevProgress = progress.find(p => p.module_id === prevModule.id)
                        if (!prevProgress || prevProgress.status !== 'completed') {
                            isLocked = true
                        }
                    }

                    const Icon = isLocked ? Lock : isCompleted ? CheckCircle2 : isActive ? PlayCircle : Circle

                    // Find assessments for this module
                    const moduleAssessments = assessments.filter(a => a.module_id === module.id)

                    return (
                        <div key={module.id} className="relative group/item">
                            <Link
                                href={isLocked ? '#' : `/courses/${courseSlug}/modules/${module.slug}`}
                                className={cn(
                                    "flex items-start gap-3 p-3 rounded-xl transition-all relative z-10",
                                    isActive
                                        ? "bg-indigo-50 text-indigo-900 shadow-sm ring-1 ring-indigo-200"
                                        : isLocked
                                            ? "opacity-60 cursor-not-allowed bg-slate-50"
                                            : "hover:bg-slate-50 text-slate-600 hover:text-slate-900"
                                )}
                                onClick={(e) => isLocked && e.preventDefault()}
                            >
                                <div className={cn(
                                    "mt-0.5 shrink-0 transition-colors",
                                    isActive ? "text-indigo-600" :
                                        isCompleted ? "text-emerald-500" :
                                            isLocked ? "text-slate-400" : "text-slate-300 group-hover/item:text-slate-400"
                                )}>
                                    <Icon size={18} className={cn(isActive && "animate-pulse")} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className={cn(
                                        "text-sm font-medium leading-snug",
                                        isActive ? "font-bold" : ""
                                    )}>
                                        {module.sequence}. {module.title}
                                    </p>
                                    {module.estimated_duration && (
                                        <p className="text-[10px] uppercase tracking-wider text-slate-400 mt-1 font-bold">
                                            {module.estimated_duration} min
                                        </p>
                                    )}
                                </div>
                            </Link>

                            {/* Assessment Links Removed to Declutter Learning Space (moved to Course Page Accordion) */}
                            {/* {isActive && moduleAssessments.length > 0 && (
                                <div className="mt-2 ml-4 pl-4 border-l-2 border-indigo-100 space-y-2 animate-in slide-in-from-top-2 duration-300">
                                    {moduleAssessments.map((assessment) => (
                                        <Link
                                            key={assessment.id}
                                            href={`/courses/${courseSlug}/assessments/${assessment.id}`}
                                            className="block group/assessment"
                                        >
                                            <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-purple-300 hover:shadow-md hover:translate-x-1 transition-all">
                                                <div className="shrink-0 w-8 h-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center group-hover/assessment:bg-purple-600 group-hover/assessment:text-white transition-colors">
                                                    <ClipboardCheck size={16} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="text-sm font-bold text-slate-700 group-hover/assessment:text-purple-700 leading-tight">
                                                        {assessment.title}
                                                    </h4>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className="text-[10px] uppercase font-bold text-slate-400">
                                                            {assessment.passing_score}% Pass
                                                        </span>
                                                        {assessment.time_limit_minutes && (
                                                            <>
                                                                <span className="w-1 h-1 rounded-full bg-slate-300" />
                                                                <span className="text-[10px] uppercase font-bold text-slate-400">
                                                                    {assessment.time_limit_minutes}m
                                                                </span>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )} */}

                            {/* Tooltip for Locked Items */}
                            {isLocked && (
                                <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 w-48 bg-slate-900 text-white text-xs rounded-lg py-2 px-3 shadow-xl opacity-0 invisible group-hover/item:opacity-100 group-hover/item:visible transition-all z-50 pointer-events-none">
                                    <div className="font-bold mb-1 flex items-center gap-1">
                                        <Lock size={10} /> Locked
                                    </div>
                                    <p className="text-slate-300 text-[10px] leading-tight">
                                        Complete <span className="text-white font-medium">"{previousModuleName}"</span> to unlock.
                                    </p>
                                    {/* Arrow */}
                                    <div className="absolute top-1/2 -left-1 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-slate-900" />
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
