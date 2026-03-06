/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/no-unescaped-entities */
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
    Rocket,
    Download
} from 'lucide-react';

// ... (inside component)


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

    async function handleExport(assessment: Assessment) {
        try {
            toast.promise(
                async () => {
                    const { getAssessmentExportDataAction } = await import('@/lib/actions/assessment')
                    const { data, error } = await getAssessmentExportDataAction(assessment.id)

                    if (error || !data) throw new Error(error || 'Failed to fetch data')

                    // Generate CSV
                    const headers = ['Student Name', 'Email', 'Attempt Number', 'Status', 'Score', 'Submitted At']
                    data.questions.forEach((q, i) => {
                        // Clean question text for header
                        headers.push(`Q${i + 1}: ${q.question_text || 'Question'}`)
                    })

                    const csvRows = [headers.join(',')]

                    for (const attempt of data.attempts) {
                        const row = [
                            `"${attempt.user?.full_name || 'Unknown'}"`,
                            `"${attempt.user?.email || 'Unknown'}"`,
                            attempt.attempt_number || 1,
                            attempt.status,
                            attempt.score ?? 0,
                            `"${attempt.submitted_at ? new Date(attempt.submitted_at).toLocaleString() : ''}"`
                        ]

                        data.questions.forEach(q => {
                            const answer = attempt.answers.find((a: any) => a.question_id === q.id)
                            let answerVal = ''
                            if (answer) {
                                if (answer.answer_text) answerVal = answer.answer_text
                                // Handle MCQ choice
                                else if (answer.answer_metadata?.selectedOption) answerVal = answer.answer_metadata.selectedOption
                                else if (typeof answer.answer_metadata === 'string') answerVal = answer.answer_metadata
                            }
                            // Escape quotes
                            row.push(`"${answerVal.replace(/"/g, '""')}"`)
                        })
                        csvRows.push(row.join(','))
                    }

                    const csvContent = csvRows.join('\n')
                    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
                    const url = URL.createObjectURL(blob)
                    const link = document.createElement('a')
                    link.setAttribute('href', url)
                    link.setAttribute('download', `${assessment.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_export.csv`)
                    document.body.appendChild(link)
                    link.click()
                    document.body.removeChild(link)
                },
                {
                    loading: 'Generating CSV...',
                    success: 'Export downloaded!',
                    error: (err) => `Export failed: ${err.message}`
                }
            )
        } catch (err: any) {
            console.error('Export error:', err)
        }
    }

    const [loading, setLoading] = useState(true);
    const [courseTitle, setCourseTitle] = useState('');
    const [assessments, setAssessments] = useState<Assessment[]>([]);
    const [modules, setModules] = useState<Module[]>([]);
    const [error, setError] = useState<string | null>(null);

    // Dialog States
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editAssessment, setEditAssessment] = useState<Assessment | null>(null);

    const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
    const [archivedAssessments, setArchivedAssessments] = useState<Assessment[]>([]);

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

            // 2. Parallel Fetch: Assessments, Archived & Modules
            const [assessmentsResult, archivedResult, modulesResult] = await Promise.allSettled([
                getAssessmentsByCourseId(courseId, supabase),
                import('@/lib/db/assessments').then(m => m.getArchivedAssessmentsByCourseId(courseId, supabase)),
                supabase
                    .from('modules')
                    .select('*')
                    .eq('course_id', courseId)
                    .is('deleted_at', null)
                    .order('sequence')
            ]);

            // Handle Active Assessments
            if (assessmentsResult.status === 'fulfilled') {
                const { data, error } = assessmentsResult.value;
                if (error) throw error;
                setAssessments(data || []);
            }

            // Handle Archived Assessments
            if (archivedResult.status === 'fulfilled') {
                const { data, error } = archivedResult.value;
                if (!error) {
                    setArchivedAssessments(data || []);
                }
            }

            // Handle Modules
            if (modulesResult.status === 'fulfilled') {
                const { data, error } = modulesResult.value;
                if (!error) {
                    setModules(data || []);
                }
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

            toast.success("Assessment Archived", {
                description: "Assessment has been moved to the archive.",
            });
            loadData();
        } catch (err: any) {
            alert('Failed to delete: ' + err.message);
        }
    }

    async function handleRestore(id: string) {
        try {
            // Dynamic import to avoid build issues if not fully propagated yet, though not strictly necessary if pure client
            const { restoreAssessment } = await import('@/lib/db/assessments');
            const { success, error } = await restoreAssessment(id, supabase);

            if (!success) throw error;

            toast.success("Assessment Restored", {
                description: "Assessment has been restored as published.",
                className: "bg-emerald-50 border-emerald-200 text-emerald-800"
            });
            loadData();
        } catch (err: any) {
            toast.error("Restore Failed", {
                description: err.message || "Failed to restore assessment",
            });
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

                toast.success("Status Updated", {
                    description: `Assessment ${status === 'published' ? 'published' : 'unpublished'} successfully.`,
                    className: "bg-emerald-50 border-emerald-200 text-emerald-800"
                });
            } else {
                loadData();
            }
        } catch (err: any) {
            console.error('Error updating status:', err);
            loadData(); // Revert
            toast.error("Update Failed", {
                description: err.message || "Failed to update status",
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

                <div className="flex items-center gap-4 border-b border-slate-200">
                    <button
                        onClick={() => setActiveTab('active')}
                        className={cn(
                            "pb-4 text-sm font-bold uppercase tracking-widest transition-all",
                            activeTab === 'active'
                                ? "text-indigo-600 border-b-2 border-indigo-600"
                                : "text-slate-400 hover:text-slate-600"
                        )}
                    >
                        Active ({assessments.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('archived')}
                        className={cn(
                            "pb-4 text-sm font-bold uppercase tracking-widest transition-all",
                            activeTab === 'archived'
                                ? "text-indigo-600 border-b-2 border-indigo-600"
                                : "text-slate-400 hover:text-slate-600"
                        )}
                    >
                        Archived ({archivedAssessments.length})
                    </button>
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
                        {activeTab === 'active' ? 'Active' : 'Archived'} Assessments
                    </h2>
                    {activeTab === 'active' && (
                        <Button
                            onClick={() => setIsCreateOpen(true)}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest text-[10px] rounded-xl shadow-lg shadow-indigo-500/20 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 transition-all h-10 px-6"
                        >
                            <Plus size={16} className="mr-2" />
                            New Assessment
                        </Button>
                    )}
                </div>

                {loading ? (
                    <div className="flex justify-center p-12">
                        <Loader2 className="animate-spin text-indigo-600" size={32} />
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {(activeTab === 'active' ? assessments : archivedAssessments).length === 0 ? (
                            <div className="bg-slate-50 border-2 border-slate-100 border-dashed rounded-3xl p-12 text-center space-y-4">
                                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                                    <FileText size={32} />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-lg font-black text-slate-900 uppercase italic">
                                        No {activeTab} Assessments
                                    </h3>
                                    <p className="text-slate-500 text-sm font-medium">
                                        {activeTab === 'active'
                                            ? "Create your first quiz to test student knowledge."
                                            : "No archived assessments found."}
                                    </p>
                                </div>
                                {activeTab === 'active' && (
                                    <Button
                                        variant="outline"
                                        onClick={() => setIsCreateOpen(true)}
                                        className="mt-4 border-2 border-indigo-200 text-indigo-600 hover:bg-indigo-50 font-black uppercase tracking-widest text-[10px] rounded-xl h-10"
                                    >
                                        Create Assessment
                                    </Button>
                                )}
                            </div>
                        ) : (
                            (activeTab === 'active' ? assessments : archivedAssessments).map((assessment) => (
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
                                            {activeTab === 'active' ? (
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
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        onClick={() => handleExport(assessment)}
                                                        variant="outline"
                                                        className="font-bold uppercase tracking-widest text-[10px] h-8 px-3 rounded-lg border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-200"
                                                    >
                                                        <Download size={14} className="mr-2" />
                                                        Export CSV
                                                    </Button>
                                                    <Button
                                                        onClick={() => handleRestore(assessment.id)}
                                                        className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700 font-bold uppercase tracking-widest text-[10px] h-8 px-3 rounded-lg border border-emerald-200"
                                                    >
                                                        Restore
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </Card>
                            ))
                        )}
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
                onSuccess={(newAssessmentId) => {
                    if (editAssessment) {
                        loadData();
                        setEditAssessment(null);
                    } else if (newAssessmentId) {
                        router.push(`/admin/courses/${courseId}/assessments/${newAssessmentId}`);
                    } else {
                        loadData();
                        setIsCreateOpen(false);
                    }
                }}
                modules={modules}
            />
        </div >
    );
}
