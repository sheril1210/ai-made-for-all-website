'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams, usePathname } from 'next/navigation';
import {
    ArrowLeft,
    Loader2,
    Settings2,
    LayoutDashboard,
    Clock,
    ChevronRight,
    Globe,
    FileText,
    Database,
    Video
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getModuleById } from '@/lib/db/modules';
import { getCourseById } from '@/lib/db/courses';
import type { Module, Course } from '@/types/course';
import { cn } from '@/lib/utils';

export default function ModuleEditorLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const params = useParams();
    const courseId = params.courseId as string;
    const moduleId = params.moduleId as string;

    const [loading, setLoading] = useState(true);
    const [module, setModule] = useState<Module | null>(null);
    const [course, setCourse] = useState<Course | null>(null);

    useEffect(() => {
        loadData();
    }, [courseId, moduleId]);

    async function loadData() {
        try {
            setLoading(true);
            const [moduleRes, courseRes] = await Promise.all([
                getModuleById(moduleId),
                getCourseById(courseId)
            ]);

            if (moduleRes.error) throw moduleRes.error;
            if (courseRes.error) throw courseRes.error;

            setModule(moduleRes.data);
            setCourse(courseRes.data);
        } catch (error) {
            console.error('Error loading layout data:', error);
        } finally {
            setLoading(false);
        }
    }

    if (loading && !module) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-indigo-600" />
                <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">Loading Module Frame...</p>
            </div>
        );
    }

    if (!module || !course) return children;

    const tabs = [
        { id: 'edit', label: 'Content', icon: Video },
        { id: 'regional-content', label: 'Regional Examples', icon: Globe },
        { id: 'settings', label: 'Settings', icon: Settings2 },
    ];

    const activeTab = tabs.find(tab => pathname.endsWith(tab.id))?.id || 'edit';

    return (
        <div className="container mx-auto py-8 px-4 max-w-5xl animate-in fade-in duration-500">
            {/* Header Area */}
            <div className="mb-12 space-y-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-4">
                        <button
                            onClick={() => router.push(`/admin/courses/${courseId}/modules`)}
                            className="flex items-center gap-2 text-indigo-600 font-black uppercase tracking-widest text-[10px] hover:translate-x-[-4px] transition-transform"
                        >
                            <ArrowLeft size={14} />
                            Return to Module Architecture
                        </button>

                        <div className="space-y-1">
                            <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase italic flex items-center gap-3">
                                <span className="text-indigo-600">Module:</span> {module.title}
                            </h1>
                            <div className="flex items-center gap-3 text-slate-500">
                                <span className="text-[10px] font-black uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded">Course: {course.title}</span>
                                <ChevronRight size={10} />
                                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">Sequence #{module.sequence}</span>
                            </div>
                        </div>
                    </div>

                    <div className="hidden lg:flex gap-4">
                        <div className="bg-slate-900 rounded-2xl p-4 flex items-center gap-6 shadow-xl shadow-slate-900/10 shrink-0 border border-white/5">
                            <div className="space-y-0.5">
                                <p className="text-[8px] font-black text-indigo-400 uppercase tracking-widest">Architectural Unit</p>
                                <p className="text-xs font-black text-white italic">UNIT {module.sequence}</p>
                            </div>
                            <div className="w-px h-8 bg-white/10" />
                            <div className="space-y-0.5 text-right">
                                <p className="text-[8px] font-black text-emerald-400 uppercase tracking-widest">Last Modified</p>
                                <p className="text-[9px] font-black text-white/40 tabular-nums">
                                    {new Date(module.updated_at).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sub-Route Tabs */}
                <div className="flex gap-1 border-b-2 border-slate-100 overflow-x-auto no-scrollbar">
                    {tabs.map((tab) => {
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => router.push(`/admin/courses/${courseId}/modules/${moduleId}/${tab.id}`)}
                                className={cn(
                                    "px-8 py-4 font-black uppercase tracking-widest text-[10px] whitespace-nowrap transition-all border-b-2 -mb-[2px] flex items-center gap-2",
                                    isActive
                                        ? "text-indigo-600 border-indigo-600 bg-indigo-50/30"
                                        : "text-slate-400 border-transparent hover:text-indigo-400 hover:border-slate-200"
                                )}
                            >
                                <tab.icon size={14} />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Page Content */}
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                {children}
            </div>

            {/* Shared Footer Area */}
            <div className="mt-20 pt-12 border-t border-slate-100">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-slate-50 p-6 rounded-3xl space-y-1 border border-slate-100">
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Module Identity</p>
                        <p className="text-[10px] font-bold text-slate-900 truncate">UUID: {module.id}</p>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-3xl space-y-1 border border-slate-100">
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Content Slug</p>
                        <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">/{module.slug}</p>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-3xl space-y-1 border border-slate-100">
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Status</p>
                        <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-1">
                            <Database size={10} />
                            In Database
                        </p>
                    </div>
                    <div className="bg-slate-900 p-6 rounded-3xl space-y-1 border border-white/5 flex items-center gap-4">
                        <div className="w-8 h-8 bg-indigo-500/20 rounded-lg flex items-center justify-center text-indigo-400">
                            <Clock size={16} />
                        </div>
                        <div className="space-y-0.5">
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">Velocity</p>
                            <p className="text-sm font-black text-white italic leading-none">{module.estimated_duration}m</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
