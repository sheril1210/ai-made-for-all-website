'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
    FormDescription
} from '@/components/ui/form';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2, Plus, ArrowLeft, Pencil, Trash2, FileText } from 'lucide-react';
import { createAssessment, updateAssessment, getAssessmentQuestions, deleteQuestion } from '@/lib/db/assessments';
import { Assessment, Question } from '@/types/assessment';
import { QuestionForm } from '@/components/admin/QuestionForm';
import type { Module } from '@/types/course';
import { createClient } from '@/lib/supabase/client';

const assessmentSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    description: z.string().optional(),
    module_id: z.string().min(1, 'Please select a module'),
    assessment_type: z.enum(['mcq', 'short_answer', 'file_upload', 'mixed']),
    passing_score: z.coerce.number().min(0).max(100),
    time_limit_minutes: z.coerce.number().min(0).optional(),
    max_attempts: z.coerce.number().min(0).optional(),
});

type AssessmentFormValues = z.infer<typeof assessmentSchema>;

interface AssessmentFormDialogProps {
    isOpen: boolean;
    onClose: () => void;
    courseId: string;
    initialData: Assessment | null;
    onSuccess: (assessmentId?: string) => void;
    modules: Module[];
}

export function AssessmentFormDialog({
    isOpen,
    onClose,
    courseId,
    initialData,
    onSuccess,
    modules
}: AssessmentFormDialogProps) {
    const [isSubmittingDetail, setIsSubmittingDetail] = useState(false);
    // Removed 'step' state
    const [assessmentId, setAssessmentId] = useState<string | null>(null);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [isQuestionDialogOpen, setIsQuestionDialogOpen] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
    const [loadingQuestions, setLoadingQuestions] = useState(false);
    const supabase = createClient();

    // Import the new dialog
    const { QuestionFormDialog } = require('./QuestionFormDialog'); // Dynamic import to avoid circular dep if any, or just import at top

    const form = useForm<AssessmentFormValues>({
        resolver: zodResolver(assessmentSchema),
        defaultValues: {
            title: '',
            description: '',
            module_id: '',
            assessment_type: 'mcq',
            passing_score: 70,
            time_limit_minutes: 0,
            max_attempts: 0,
        },
    });

    useEffect(() => {
        if (isOpen) {
            setAssessmentId(initialData?.id || null);
            setQuestions([]);
            setEditingQuestion(null);
            setIsQuestionDialogOpen(false);

            if (initialData) {
                form.reset({
                    title: initialData.title,
                    description: initialData.description || '',
                    module_id: initialData.module_id,
                    assessment_type: initialData.assessment_type,
                    passing_score: initialData.passing_score,
                    time_limit_minutes: initialData.time_limit_minutes || 0,
                    max_attempts: initialData.max_attempts || 0,
                });
                loadQuestions(initialData.id);
            } else {
                form.reset({
                    title: '',
                    description: '',
                    module_id: '',
                    assessment_type: 'mcq',
                    passing_score: 70,
                    time_limit_minutes: 0,
                    max_attempts: 0,
                });
            }
        }
    }, [isOpen, initialData, form]);

    const loadQuestions = async (id: string) => {
        setLoadingQuestions(true);
        const { data: rawQuestions } = await supabase
            .from('questions')
            .select('*')
            .eq('assessment_id', id)
            .is('deleted_at', null)
            .order('sequence');

        setQuestions(rawQuestions || []);
        setLoadingQuestions(false);
    };

    // Auto-save details when moving to add question, or explicit save
    async function saveDetails(data: AssessmentFormValues): Promise<string | null> {
        setIsSubmittingDetail(true);
        try {
            const payload: any = {
                ...data,
                time_limit_minutes: data.time_limit_minutes === 0 ? null : data.time_limit_minutes,
                max_attempts: data.max_attempts === 0 ? null : data.max_attempts,
                status: 'draft' // Or keep existing status
            };

            let result;
            if (initialData || assessmentId) {
                const id = initialData?.id || assessmentId!;
                const res = await updateAssessment(id, payload, supabase);
                result = res.data;
            } else {
                result = await createAssessment(payload, supabase);
            }

            if (result.error) throw result.error;
            if (!result.data) throw new Error("No data returned");

            const newId = result.data.id;
            setAssessmentId(newId);
            return newId;
        } catch (error: any) {
            console.error('Error saving assessment:', error);
            form.setError('root', { message: error.message });
            return null;
        } finally {
            setIsSubmittingDetail(false);
        }
    }

    const handleAddQuestionClick = async () => {
        // First save details if no ID
        if (!assessmentId) {
            const valid = await form.trigger();
            if (!valid) return;
            const values = form.getValues();
            const newId = await saveDetails(values);
            if (newId) {
                setEditingQuestion(null);
                setIsQuestionDialogOpen(true);
            }
        } else {
            // Check if form is dirty? Maybe auto-save changes before adding question?
            // For simplicity, we just open dialog, assuming details are relatively stable or user will save context later.
            // But good UX handles sync. Let's trigger save if dirty.
            if (form.formState.isDirty) {
                const values = form.getValues();
                await saveDetails(values);
            }
            setEditingQuestion(null);
            setIsQuestionDialogOpen(true);
        }
    }

    const handleEditQuestion = (q: Question) => {
        setEditingQuestion(q);
        setIsQuestionDialogOpen(true);
    };

    const handleDeleteQuestion = async (id: string) => {
        if (!confirm('Delete this question?')) return;
        await deleteQuestion(id, supabase);
        if (assessmentId) loadQuestions(assessmentId);
    };

    const handleQuestionDialogSuccess = (action?: 'add_another') => {
        if (assessmentId) loadQuestions(assessmentId);
        if (action === 'add_another') {
            // Keep dialog open, reset editing state (QuestionForm handles its own reset for add_another usually, 
            // but we need to ensure we are in 'add' mode)
            setEditingQuestion(null);
        } else {
            setIsQuestionDialogOpen(false);
            setEditingQuestion(null);
        }
    };

    const handleClose = () => {
        onSuccess(assessmentId || undefined);
        onClose();
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
                <DialogContent className="max-w-4xl rounded-3xl p-0 overflow-hidden border-0 shadow-2xl h-[90vh] flex flex-col">
                    <div className="bg-indigo-600 p-6 shrink-0 flex justify-between items-start">
                        <div>
                            <DialogHeader>
                                <DialogTitle className="text-2xl font-black text-white uppercase italic tracking-tight">
                                    {initialData ? 'Edit Assessment' : 'New Assessment'}
                                </DialogTitle>
                                <DialogDescription className="text-indigo-100 font-bold uppercase tracking-widest text-[10px]">
                                    Manage Details & Questions
                                </DialogDescription>
                            </DialogHeader>
                        </div>
                        <Button variant="outline" onClick={handleClose} className="bg-indigo-700 border-indigo-500 text-white hover:bg-indigo-500 font-bold text-xs">
                            Done
                        </Button>
                    </div>

                    <div className="flex-1 overflow-y-auto bg-slate-50 p-8 space-y-8">
                        {/* SECTION 1: DETAILS */}
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                                <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-[10px]">1</span>
                                Assessment Details
                            </h3>
                            <Form {...form}>
                                <div className="space-y-6">
                                    <FormField
                                        control={form.control}
                                        name="title"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-500">Title <span className="text-rose-500">*</span></FormLabel>
                                                <FormControl>
                                                    <Input placeholder="e.g. Module 1 Quiz" {...field} className="h-12 border-2 border-slate-200 focus:ring-indigo-500 rounded-xl font-bold text-sm" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <FormField
                                            control={form.control}
                                            name="module_id"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-500">Module <span className="text-rose-500">*</span></FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger className="h-12 border-2 border-slate-200 focus:ring-indigo-500 rounded-xl font-bold text-xs uppercase tracking-wide">
                                                                <SelectValue placeholder="Select a module" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent className="rounded-xl border-2 border-slate-200 max-h-60">
                                                            {modules.map((module) => (
                                                                <SelectItem key={module.id} value={module.id} className="font-bold text-xs">
                                                                    {module.title}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <div className="grid grid-cols-2 gap-4">
                                            <FormField
                                                control={form.control}
                                                name="passing_score"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-500">Passing (%)</FormLabel>
                                                        <FormControl>
                                                            <Input type="number" min="0" max="100" {...field} className="h-12 border-2 border-slate-200 focus:ring-indigo-500 rounded-xl font-bold text-sm" />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            <FormField
                                                control={form.control}
                                                name="time_limit_minutes"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-500">Time (mins)</FormLabel>
                                                        <FormControl>
                                                            <Input type="number" min="0" {...field} placeholder="0 = Unlimited" className="h-12 border-2 border-slate-200 focus:ring-indigo-500 rounded-xl font-bold text-sm" />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                    </div>

                                    {/* Save Details Button - Optional but good for explicit saving */}
                                    <div className="flex justify-end">
                                        <Button
                                            type="button"
                                            disabled={isSubmittingDetail || !form.formState.isDirty}
                                            onClick={form.handleSubmit(saveDetails)}
                                            variant="ghost"
                                            className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 font-bold text-xs uppercase"
                                        >
                                            {isSubmittingDetail ? <Loader2 className="w-3 h-3 animate-spin mr-2" /> : null}
                                            Save Details
                                        </Button>
                                    </div>
                                </div>
                            </Form>
                        </div>

                        {/* SECTION 2: QUESTIONS */}
                        <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-sm flex flex-col min-h-[300px]">
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                                <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                    <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-[10px]">2</span>
                                    Questions ({questions.length})
                                </h3>
                                <Button
                                    onClick={handleAddQuestionClick}
                                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest text-[10px] rounded-lg h-9 px-4"
                                >
                                    <Plus size={14} className="mr-2" /> Add Question
                                </Button>
                            </div>

                            <div className="p-6 flex-1">
                                {questions.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-100 rounded-xl bg-slate-50/50">
                                        <div className="w-12 h-12 bg-white text-slate-300 rounded-full flex items-center justify-center mb-4 shadow-sm">
                                            <FileText size={24} />
                                        </div>
                                        <p className="text-slate-500 text-sm font-medium mb-4">No questions added yet.</p>
                                        <Button onClick={handleAddQuestionClick} variant="outline" className="border-indigo-200 text-indigo-600 hover:bg-indigo-50 font-bold text-xs uppercase">
                                            Add First Question
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {questions.map((q, i) => (
                                            <div key={q.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-start gap-4 group hover:border-indigo-200 transition-all">
                                                <span className="flex items-center justify-center w-6 h-6 rounded bg-slate-100 text-slate-500 text-[10px] font-bold shrink-0">{i + 1}</span>
                                                <div className="flex-1">
                                                    <p className="font-bold text-slate-900 text-sm line-clamp-2">{q.question_text}</p>
                                                    <div className="flex gap-2 mt-1">
                                                        <span className="px-1.5 py-0.5 bg-slate-100 rounded text-[9px] font-black uppercase text-slate-500">{q.question_type}</span>
                                                        <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-600 rounded text-[9px] font-black uppercase">{q.points} PTS</span>
                                                    </div>
                                                </div>
                                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400 hover:text-indigo-600" onClick={() => handleEditQuestion(q)}>
                                                        <Pencil size={14} />
                                                    </Button>
                                                    <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400 hover:text-rose-600" onClick={() => handleDeleteQuestion(q.id)}>
                                                        <Trash2 size={14} />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Nested Question Dialog */}
            {assessmentId && (
                <QuestionFormDialog
                    isOpen={isQuestionDialogOpen}
                    onClose={() => setIsQuestionDialogOpen(false)}
                    assessmentId={assessmentId}
                    questionToEdit={editingQuestion}
                    nextSequence={questions.length}
                    onSuccess={handleQuestionDialogSuccess}
                />
            )}
        </>
    );
}
