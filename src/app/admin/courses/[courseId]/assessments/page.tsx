'use client';

// Prevent static generation - requires admin authentication
export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { CourseAdminNav } from '@/components/admin/CourseAdminNav';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    Plus,
    Loader2,
    FileText,
    Clock,
    Target,
    MoreVertical,
    Pencil,
    Trash2,
    List,
    AlertCircle,
    Rocket
} from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { createClient } from '@/lib/supabase/client';
import { getAssessmentsByCourseId, deleteAssessment, updateAssessment } from '@/lib/db/assessments';
// import { getModulesByCourseId } from '@/lib/db/modules';
import { Assessment } from '@/types/assessment';
import { AssessmentFormDialog } from '@/components/admin/AssessmentFormDialog'; // Will create this next
import type { Module } from '@/types/course';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { AccessibleAlert } from '@/components/ui/AccessibleModal';

export default function CourseAssessmentsPage() {
    const router = useRouter();
    const params = useParams();
    const courseId = params.courseId as string;
    const supabase = createClient();

    const [loading, setLoading] = useState(true);
    const [courseTitle, setCourseTitle] = useState('');
    const [assessments, setAssessments] = useState<Assessment[]>([]);
    const [modules, setModules] = useState<Module[]>([]);
    const [error, setError] = useState<string | null>(null);

    // Dialog States
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editAssessment, setEditAssessment] = useState<Assessment | null>(null);

    useEffect(() => {
        loadData();
    }, [courseId]);

    async function loadData() {
        try {
            setLoading(true);
            setError(null);

            // 1. Get Course Info
            const { data: courseData, error: courseError } = await supabase
                .from('courses')
                .select('title')
                .eq('id', courseId)
                .single();

            if (courseError) throw courseError;
            setCourseTitle(courseData.title);

            // 2. Parallel Fetch: Assessments & Modules
            // We use Promise.allSettled to ensure potential assessment errors don't block module loading
            // (Modules are critical for the "Create Assessment" form)
            const [assessmentsResult, modulesResult] = await Promise.allSettled([
                getAssessmentsByCourseId(courseId, supabase),
                supabase
                    .from('modules')
                    .select('*')
                    .eq('course_id', courseId)
                    .is('deleted_at', null)
                    .order('sequence')
            ]);

            // Handle Assessments Result
            if (assessmentsResult.status === 'fulfilled') {
                const { data, error } = assessmentsResult.value;
                if (error) throw error;
                setAssessments(data || []);
            } else {
                throw assessmentsResult.reason;
            }

            // Handle Modules Result
            if (modulesResult.status === 'fulfilled') {
                const { data, error } = modulesResult.value;
                if (!error) {
                    setModules(data || []);
                } else {
                    console.error('Error loading modules:', error);
                }
            } else {
                console.error('Error loading modules:', modulesResult.reason);
            }

        } catch (err: any) {
            console.error('Error loading assessments:', err);
            setError(err.message || 'Failed to load data');
        } finally {
            setLoading(false);
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Are you sure you want to delete this assessment? Questions will be preserved but archived.')) return;

        try {
            const { success, error } = await deleteAssessment(id, supabase);
            if (!success) throw error;
            loadData();
        } catch (err: any) {
            alert('Failed to delete: ' + err.message);
        }
    }

    async function handleStatusChange(id: string, status: 'draft' | 'published') {
        try {
            // Optimistic update
            const { data, error } = await updateAssessment(id, { status }, supabase);

            if (error) throw error;

            if (data) {
                setAssessments(prev => prev.map(a => a.id === id ? data : a));
                router.refresh();

                toast({
                    title: "Status Updated",
                    description: `Assessment ${status === 'published' ? 'published' : 'unpublished'} successfully.`,
                    className: "bg-emerald-50 border-emerald-200 text-emerald-800"
                });
            } else {
                loadData();
            }
        } catch (err: any) {
            console.error('Error updating status:', err);
            loadData(); // Revert
            toast({
                title: "Update Failed",
                description: err.message || "Failed to update status",
                variant: "destructive"
            });
        }
    }

    const getModuleName = (moduleId: string) => {
        const m = modules.find(mod => mod.id === moduleId);
        return m ? m.title : 'Unassigned';
    };

    return (
        <div className="container mx-auto py-8 px-4 max-w-5xl animate-in fade-in duration-500">
            {/* Header & Tabs */}
            <div className="mb-8 space-y-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-2">
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase italic flex items-center gap-3">
                            <span className="text-indigo-600">Admin:</span> Course Builder
                        </h1>
                        <div className="flex items-center gap-3 text-slate-500">
                            {courseTitle && <p className="text-sm font-bold truncate">"{courseTitle}"</p>}
                            <span className="text-[10px] font-black uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded text-slate-600">Assessments</span>
                        </div>
                    </div>
                </div>

                <CourseAdminNav />
            </div>

            {error && (
                <AccessibleAlert
                    type="error"
                    message={error}
                    className="mb-8"
                    onClose={() => setError(null)}
                />
            )}

            {/* Main Content */}
            <div className="max-w-4xl mx-auto space-y-6">

                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-black text-slate-900 uppercase italic tracking-tight">
                        Assessments ({assessments.length})
                    </h2>
                    <Button
                        onClick={() => setIsCreateOpen(true)}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest text-[10px] rounded-xl shadow-lg shadow-indigo-500/20 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 transition-all h-10 px-6"
                    >
                        <Plus size={16} className="mr-2" />
                        New Assessment
                    </Button>
                </div>

                {loading ? (
                    <div className="flex justify-center p-12">
                        <Loader2 className="animate-spin text-indigo-600" size={32} />
                    </div>
                ) : assessments.length === 0 ? (
                    <div className="bg-slate-50 border-2 border-slate-100 border-dashed rounded-3xl p-12 text-center space-y-4">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                            <FileText size={32} />
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-lg font-black text-slate-900 uppercase italic">No Assessments Yet</h3>
                            <p className="text-slate-500 text-sm font-medium">Create your first quiz to test student knowledge.</p>
                        </div>
                        <Button
                            variant="outline"
                            onClick={() => setIsCreateOpen(true)}
                            className="mt-4 border-2 border-indigo-200 text-indigo-600 hover:bg-indigo-50 font-black uppercase tracking-widest text-[10px] rounded-xl h-10"
                        >
                            Create Assessment
                        </Button>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {assessments.map((assessment) => (
                            <Card key={assessment.id} className="p-6 border-slate-200 hover:border-indigo-200 transition-all group shadow-sm hover:shadow-md">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 space-y-3">
                                        <div className="flex items-center gap-2">
                                            <span className={cn(
                                                "w-2 h-2 rounded-full",
                                                assessment.status === 'published' ? "bg-emerald-500" : "bg-slate-300"
                                            )} />
                                            <h3 className="text-base font-bold text-slate-900 leading-tight">
                                                {assessment.title}
                                            </h3>
                                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                                                {assessment.assessment_type}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                            <div className="flex items-center gap-1.5">
                                                <List size={14} className="text-indigo-400" />
                                                <span>Module: <span className="text-slate-600">{getModuleName(assessment.module_id)}</span></span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Target size={14} className="text-emerald-400" />
                                                <span>Pass: <span className="text-slate-600">{assessment.passing_score}%</span></span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Clock size={14} className="text-amber-400" />
                                                <span>Time: <span className="text-slate-600">{assessment.time_limit_minutes || '∞'}m</span></span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => router.push(`/admin/courses/${courseId}/assessments/${assessment.id}`)}
                                            className="h-9 border-2 border-slate-100 bg-slate-50 text-slate-600 hover:bg-white hover:text-indigo-600 hover:border-indigo-100 font-bold uppercase tracking-widest text-[9px] rounded-lg px-3 transition-all"
                                        >
                                            Manage Questions
                                        </Button>

                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button size="icon" variant="ghost" className="h-9 w-9 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700">
                                                    <MoreVertical size={16} />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-48 rounded-xl p-2 font-bold">
                                                <DropdownMenuLabel className="text-[10px] uppercase tracking-widest text-slate-400 px-2 py-1.5">Status</DropdownMenuLabel>
                                                {assessment.status !== 'published' ? (
                                                    <DropdownMenuItem onClick={() => handleStatusChange(assessment.id, 'published')} className="rounded-lg text-xs font-medium cursor-pointer focus:bg-emerald-50 focus:text-emerald-700 text-emerald-600">
                                                        <Rocket size={14} className="mr-2" /> Publish
                                                    </DropdownMenuItem>
                                                ) : (
                                                    <DropdownMenuItem onClick={() => handleStatusChange(assessment.id, 'draft')} className="rounded-lg text-xs font-medium cursor-pointer focus:bg-amber-50 focus:text-amber-700 text-amber-600">
                                                        <FileText size={14} className="mr-2" /> Unpublish
                                                    </DropdownMenuItem>
                                                )}
                                                <DropdownMenuSeparator />
                                                <DropdownMenuLabel className="text-[10px] uppercase tracking-widest text-slate-400 px-2 py-1.5">Actions</DropdownMenuLabel>
                                                <DropdownMenuItem onClick={() => setEditAssessment(assessment)} className="rounded-lg text-xs font-medium cursor-pointer focus:bg-indigo-50 focus:text-indigo-700">
                                                    <Pencil size={14} className="mr-2" /> Edit Settings
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleDelete(assessment.id)} className="rounded-lg text-xs font-medium cursor-pointer text-rose-600 focus:bg-rose-50 focus:text-rose-700">
                                                    <Trash2 size={14} className="mr-2" /> Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {/* Create/Edit Modal */}
            <AssessmentFormDialog
                isOpen={isCreateOpen || !!editAssessment}
                onClose={() => {
                    setIsCreateOpen(false);
                    setEditAssessment(null);
                }}
                courseId={courseId}
                initialData={editAssessment}
                /**
                 * onSuccess Handler
                 * - On Edit: reload data, close modal.
                 * - On Create: redirect to questions page to add questions immediately.
                 */
                onSuccess={(newAssessmentId) => {
                    if (editAssessment) {
                        // Was editing
                        loadData();
                        setEditAssessment(null);
                    } else if (newAssessmentId) {
                        // Was creating - redirect to manage questions
                        router.push(`/admin/courses/${courseId}/assessments/${newAssessmentId}`);
                    } else {
                        // Fallback
                        loadData();
                        setIsCreateOpen(false);
                    }
                }}
                modules={modules}
            />
        </div >
    );
}
