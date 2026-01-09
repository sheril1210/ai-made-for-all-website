'use client';

/**
 * Story 3.10: Course Publishing Workflow
 * Admin interface for validating and publishing courses.
 * Acts as a quality gate before courses go live.
 * Forced redeploy for property fixes.
 */

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
    Rocket,
    AlertTriangle,
    CheckCircle2,
    XCircle,
    Archive,
    Trash2,
    Loader2,
    Eye,
    AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    getCourseById,
    publishCourse,
    archiveCourse,
    unpublishCourse,
    deleteCourse
} from '@/lib/db/courses';
import { getModulesByCourseId } from '@/lib/db/modules';
import type { Course, Module } from '@/types/course';
import { cn } from '@/lib/utils';

interface ReadinessCheck {
    id: string;
    label: string;
    isReady: boolean;
    required: boolean;
    fixPath?: string;
}

export default function CoursePublishingPage() {
    const router = useRouter();
    const params = useParams();
    const courseId = params.courseId as string;

    const [course, setCourse] = useState<Course | null>(null);
    const [modules, setModules] = useState<Module[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [confirmDialog, setConfirmDialog] = useState<'publish' | 'archive' | 'delete' | null>(null);

    useEffect(() => {
        loadData();
    }, [courseId]);

    async function loadData() {
        try {
            setLoading(true);
            const [courseRes, modulesRes] = await Promise.all([
                getCourseById(courseId),
                getModulesByCourseId(courseId)
            ]);

            if (courseRes.error) throw courseRes.error;
            if (modulesRes.error) throw modulesRes.error;

            setCourse(courseRes.data);
            setModules(modulesRes.data || []);
        } catch (error) {
            console.error('Error loading course data:', error);
            // alert('Failed to load course data'); // simplified error handling
        } finally {
            setLoading(false);
        }
    }

    // Calculate Readiness
    const readiness: ReadinessCheck[] = [
        {
            id: 'basic',
            label: 'Basic Information (Title, Slug, Description)',
            isReady: !!(course?.title && course?.slug && course?.description && course.description.length > 10),
            required: true,
            fixPath: 'edit'
        },
        {
            id: 'thumbnail',
            label: 'Course Thumbnail',
            isReady: !!course?.thumbnail_url,
            required: true,
            fixPath: 'edit'
        },
        {
            id: 'modules',
            label: 'Learning Content (At least 1 module)',
            isReady: modules.length > 0,
            required: true,
            fixPath: 'modules'
        },
        {
            id: 'metadata',
            label: 'Targeting (Regions, Age Groups)',
            isReady: !!(course?.region?.length && course?.age_group?.length),
            required: true,
            fixPath: 'metadata'
        }
    ];

    const canPublish = readiness.every(r => !r.required || r.isReady);
    const isPublished = course?.status === 'published';
    const isArchived = course?.status === 'archived';

    async function handleStatusChange(action: 'publish' | 'unpublish' | 'archive') {
        setActionLoading(true);
        try {
            let res;
            if (action === 'publish') {
                res = await publishCourse(courseId);
                if (res.error) throw res.error;
                // Check validation result if any
                if ('validation' in res && !res.success) {
                    throw new Error('Validation failed: ' + JSON.stringify(res.validation?.errors));
                }
            } else if (action === 'archive') {
                res = await archiveCourse(courseId);
            } else {
                res = await unpublishCourse(courseId);
            }

            if (res.error) throw res.error;

            setConfirmDialog(null);
            loadData();
        } catch (error: any) {
            console.error(`Error ${action}ing course:`, error);
            alert(`Failed to ${action} course: ` + (error.message || 'Unknown error'));
        } finally {
            setActionLoading(false);
        }
    }

    async function handleDelete() {
        setActionLoading(true);
        try {
            const res = await deleteCourse(courseId);
            if (res.error) throw res.error;

            router.push('/admin/courses');
        } catch (error: any) {
            console.error('Error deleting course:', error);
            alert('Failed to delete course');
            setActionLoading(false);
        }
    }

    if (loading && !course) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-indigo-600" />
                <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">Verifying Readiness...</p>
            </div>
        );
    }

    if (!course) return null;

    return (
        <div className="container mx-auto py-8 px-4 max-w-5xl animate-in fade-in duration-500">
            {/* Header */}
            <div className="mb-12 space-y-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-2">
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase italic flex items-center gap-3">
                            <span className="text-indigo-600">Admin:</span> Launch Control
                        </h1>
                        <div className="flex items-center gap-3 text-slate-500">
                            <span className={cn(
                                "text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded",
                                isPublished ? "bg-emerald-100 text-emerald-700" :
                                    isArchived ? "bg-amber-100 text-amber-700" :
                                        "bg-slate-100 text-slate-600"
                            )}>
                                {course.status}
                            </span>
                            <p className="text-sm font-bold truncate">"{course.title}"</p>
                        </div>
                    </div>
                </div>

                <div className="flex gap-1 border-b-2 border-slate-100 overflow-x-auto no-scrollbar">
                    {[
                        { label: 'Basic Info', path: 'edit' },
                        { label: 'Metadata', path: 'metadata' },
                        { label: 'Modules', path: 'modules' },
                        { label: 'Publishing', path: 'publishing', active: true }
                    ].map((tab) => (
                        <button
                            key={tab.label}
                            onClick={() => !tab.active && router.push(`/admin/courses/${courseId}/${tab.path}`)}
                            className={cn(
                                "px-8 py-4 font-black uppercase tracking-widest text-[10px] whitespace-nowrap transition-all border-b-2 -mb-[2px]",
                                tab.active
                                    ? "text-indigo-600 border-indigo-600 bg-indigo-50/30"
                                    : "text-slate-400 border-transparent hover:text-indigo-400 hover:border-slate-200"
                            )}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Left Column: Readiness Checklist */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white rounded-3xl p-8 border-2 border-slate-100 shadow-xl shadow-slate-200/40">
                        <div className="space-y-6">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                                    <CheckCircle2 size={20} />
                                </div>
                                <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tight">
                                    Launch Readiness
                                </h3>
                            </div>

                            <div className="space-y-3">
                                {readiness.map((item) => (
                                    <div
                                        key={item.id}
                                        className={cn(
                                            "flex items-center justify-between p-4 rounded-2xl border-2 transition-all",
                                            item.isReady
                                                ? "border-emerald-100 bg-emerald-50/30"
                                                : "border-slate-100 bg-slate-50"
                                        )}
                                    >
                                        <div className="flex items-center gap-4">
                                            {item.isReady ? (
                                                <CheckCircle2 size={20} className="text-emerald-500 shrink-0" />
                                            ) : (
                                                <div className="w-5 h-5 rounded-full border-2 border-slate-300 shrink-0" />
                                            )}
                                            <span className={cn(
                                                "text-xs font-bold uppercase tracking-wide",
                                                item.isReady ? "text-slate-700" : "text-slate-400"
                                            )}>
                                                {item.label}
                                            </span>
                                        </div>
                                        {!item.isReady && item.fixPath && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => router.push(`/admin/courses/${courseId}/${item.fixPath}`)}
                                                className="h-8 px-3 text-[9px] font-black uppercase tracking-widest text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                            >
                                                Fix
                                            </Button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl p-8 border-2 border-slate-100 shadow-xl shadow-slate-200/40">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-600">
                                <Eye size={20} />
                            </div>
                            <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tight">
                                Public Preview
                            </h3>
                        </div>

                        <div className="bg-slate-900 rounded-2xl p-6 text-center space-y-4 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />

                            <div className="relative z-10 space-y-2">
                                <p className="text-white font-black uppercase text-sm tracking-widest">
                                    {isPublished ? "This course is currently LIVE" : "Preview how this course will look"}
                                </p>
                                <Button
                                    onClick={() => window.open(`/courses/${course.slug}`, '_blank')}
                                    className="bg-white text-slate-900 hover:bg-indigo-50 font-black uppercase tracking-widest text-[10px] rounded-xl px-6 h-10 border-b-4 border-slate-300 hover:border-indigo-200 active:border-b-0 active:translate-y-1 transition-all"
                                >
                                    View Storefront
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Actions */}
                <div className="space-y-6">
                    {/* Publish Action */}
                    <Card className={cn(
                        "p-6 border-2 transition-all shadow-xl",
                        isPublished
                            ? "border-emerald-200 bg-emerald-50/20 shadow-emerald-500/10"
                            : "border-indigo-100 shadow-indigo-500/10"
                    )}>
                        <div className="space-y-4">
                            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
                                <Rocket size={24} />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-lg font-black text-slate-900 uppercase italic tracking-tight">
                                    {isPublished ? "Course is Live" : "Publish Course"}
                                </h3>
                                <p className="text-[10px] font-bold text-slate-500 leading-normal">
                                    {isPublished
                                        ? "This course is visible to all students. Unpublish to revert to draft."
                                        : "Make this course visible to students. Requires all checks to pass."
                                    }
                                </p>
                            </div>

                            {isPublished ? (
                                <Button
                                    onClick={() => handleStatusChange('unpublish')}
                                    variant="outline"
                                    className="w-full h-12 border-2 border-slate-200 hover:border-amber-500 hover:text-amber-600 bg-white font-black uppercase tracking-widest text-[10px] rounded-xl transition-all"
                                >
                                    Unpublish (Revert to Draft)
                                </Button>
                            ) : (
                                <Button
                                    onClick={() => setConfirmDialog('publish')}
                                    disabled={!canPublish}
                                    className="w-full h-12 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest text-[10px] rounded-xl shadow-lg shadow-indigo-500/20 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 transition-all disabled:opacity-50 disabled:grayscale"
                                >
                                    Publish Now
                                </Button>
                            )}
                        </div>
                    </Card>

                    {/* Danger Zone */}
                    <Card className="p-6 border-2 border-rose-100 bg-rose-50/10 shadow-xl shadow-rose-500/5">
                        <div className="space-y-4">
                            <div className="w-12 h-12 bg-rose-100 rounded-2xl flex items-center justify-center text-rose-600">
                                <AlertTriangle size={24} />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-lg font-black text-rose-900 uppercase italic tracking-tight">
                                    Danger Zone
                                </h3>
                                <p className="text-[10px] font-bold text-rose-800/60 leading-normal">
                                    Irreversible actions for this course.
                                </p>
                            </div>

                            <div className="space-y-3">
                                {isArchived ? (
                                    <Button
                                        onClick={() => handleStatusChange('unpublish')}
                                        className="w-full h-10 bg-white border-2 border-amber-200 text-amber-700 hover:bg-amber-50 font-black uppercase tracking-widest text-[10px] rounded-xl"
                                    >
                                        <Archive size={14} className="mr-2" />
                                        Restore from Archive
                                    </Button>
                                ) : (
                                    <Button
                                        onClick={() => setConfirmDialog('archive')}
                                        className="w-full h-10 bg-white border-2 border-slate-200 text-slate-600 hover:border-amber-500 hover:text-amber-600 hover:bg-amber-50 font-black uppercase tracking-widest text-[10px] rounded-xl transition-all"
                                    >
                                        <Archive size={14} className="mr-2" />
                                        Archive Course
                                    </Button>
                                )}

                                <Button
                                    onClick={() => setConfirmDialog('delete')}
                                    className="w-full h-10 bg-white border-2 border-slate-200 text-slate-600 hover:border-rose-500 hover:text-rose-600 hover:bg-rose-50 font-black uppercase tracking-widest text-[10px] rounded-xl transition-all"
                                >
                                    <Trash2 size={14} className="mr-2" />
                                    Delete Course
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Confirmation Dialogs */}
            <Dialog open={!!confirmDialog} onOpenChange={() => setConfirmDialog(null)}>
                <DialogContent className="max-w-md rounded-3xl p-0 overflow-hidden border-0 shadow-2xl">
                    <div className={cn(
                        "p-8",
                        confirmDialog === 'publish' ? "bg-indigo-600" :
                            confirmDialog === 'archive' ? "bg-amber-500" :
                                "bg-rose-600"
                    )}>
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-black text-white uppercase italic tracking-tight flex items-center gap-3">
                                {confirmDialog === 'publish' && <Rocket size={24} />}
                                {confirmDialog === 'archive' && <Archive size={24} />}
                                {confirmDialog === 'delete' && <AlertTriangle size={24} />}

                                {confirmDialog === 'publish' ? "Confirm Launch" :
                                    confirmDialog === 'archive' ? "Archive Course?" :
                                        "Delete Course?"}
                            </DialogTitle>
                            <DialogDescription className="text-white/80 font-bold uppercase tracking-widest text-[10px]">
                                {confirmDialog === 'publish' ? "Ready to make this legal?" :
                                    confirmDialog === 'archive' ? "Hide from students but keep data?" :
                                        "This action cannot be easily undone."}
                            </DialogDescription>
                        </DialogHeader>
                    </div>

                    <div className="p-8 bg-white space-y-4">
                        <p className="text-sm font-bold text-slate-600 leading-relaxed">
                            {confirmDialog === 'publish' && "This course will become immediately available to all eligible students on the platform. Storage access policies will be enforced."}
                            {confirmDialog === 'archive' && "Archived courses are hidden from the catalog but student progress is preserved. You can restore it later."}
                            {confirmDialog === 'delete' && (
                                <span className="text-rose-600">
                                    You are about to delete <strong>{course.title}</strong>. This includes all module associations. Student progress may be formatted.
                                </span>
                            )}
                        </p>
                    </div>

                    <div className="bg-slate-50 border-t border-slate-100 p-8 flex gap-4">
                        <Button
                            variant="outline"
                            onClick={() => setConfirmDialog(null)}
                            className="flex-1 h-14 border-2 border-slate-200 text-slate-900 font-black uppercase tracking-widest text-[10px] rounded-2xl transition-all"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={() => {
                                if (confirmDialog === 'publish') handleStatusChange('publish');
                                if (confirmDialog === 'archive') handleStatusChange('archive');
                                if (confirmDialog === 'delete') handleDelete();
                            }}
                            disabled={actionLoading}
                            className={cn(
                                "flex-1 h-14 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl border-b-4 active:border-b-0 active:translate-y-1 transition-all",
                                confirmDialog === 'publish' ? "bg-indigo-600 hover:bg-indigo-500 border-indigo-800" :
                                    confirmDialog === 'archive' ? "bg-amber-500 hover:bg-amber-400 border-amber-700" :
                                        "bg-rose-600 hover:bg-rose-500 border-rose-800"
                            )}
                        >
                            {actionLoading ? <Loader2 className="animate-spin" /> : "Confirm Action"}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
