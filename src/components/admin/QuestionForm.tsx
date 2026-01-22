'use client';

import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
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
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { createQuestion, updateQuestion } from '@/lib/db/assessments';
import { Question } from '@/types/assessment';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

const questionSchema = z.object({
    question_text: z.string().min(5, 'Question text must be at least 5 characters'),
    question_type: z.enum(['mcq', 'short_answer', 'file_upload']),
    points: z.coerce.number().min(1),
    options: z.array(z.string()).optional(), // Made optional
    correctAnswer: z.string().optional(), // Made optional
    explanation: z.string().optional(),
    hint: z.string().optional(),
}).superRefine((data, ctx) => {
    if (data.question_type === 'mcq') {
        if (!data.options || data.options.length < 2) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "At least 2 options required for MCQ",
                path: ["options"]
            });
        }
        if (data.options && data.options.some(o => !o || o.trim() === '')) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "All options must be filled",
                path: ["options"]
            });
        }
        if (!data.correctAnswer) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Correct answer must be selected",
                path: ["correctAnswer"]
            });
        }
    }
});

type QuestionFormValues = z.infer<typeof questionSchema>;

interface QuestionFormProps {
    assessmentId: string;
    initialData: Question | null;
    onSuccess: (action?: 'add_another') => void;
    onCancel: () => void;
    nextSequence: number;
}

export function QuestionForm({
    assessmentId,
    initialData,
    onSuccess,
    onCancel,
    nextSequence
}: QuestionFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const supabase = createClient();

    const form = useForm<QuestionFormValues>({
        resolver: zodResolver(questionSchema),
        defaultValues: {
            question_text: '',
            question_type: 'mcq',
            points: 10,
            options: ['', '', '', ''],
            correctAnswer: 'A',
            explanation: '',
            hint: '',
        },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "options" as any,
    });

    const questionType = form.watch('question_type');

    useEffect(() => {
        if (initialData) {
            const metadata = initialData.question_metadata || {};
            form.reset({
                question_text: initialData.question_text,
                question_type: initialData.question_type,
                points: initialData.points,
                options: metadata.options || ['', '', '', ''],
                correctAnswer: metadata.correctAnswer || 'A',
                explanation: metadata.explanation || '',
                hint: metadata.hint || '',
            });
        }
    }, [initialData, form]);

    async function onSubmit(data: QuestionFormValues) {
        // Handle "Save & Add Another" specifically
        submitQuestion(data, false);
    }

    async function submitQuestion(data: QuestionFormValues, addAnother: boolean) {
        setIsSubmitting(true);
        try {
            const metadata = {
                options: data.question_type === 'mcq' ? data.options : undefined,
                correctAnswer: data.question_type === 'mcq' ? data.correctAnswer : undefined,
                explanation: data.explanation,
                hint: data.hint
            };

            const payload: any = {
                assessment_id: assessmentId,
                question_text: data.question_text,
                question_type: data.question_type,
                points: data.points,
                question_metadata: metadata,
            };

            if (!initialData) {
                payload.sequence = nextSequence;
            }

            let error;
            if (initialData) {
                const res = await updateQuestion(initialData.id, payload, supabase);
                error = res.error;
            } else {
                const res = await createQuestion(payload, supabase);
                error = res.error;
            }

            if (error) throw error;

            if (addAnother) {
                // Reset form for new entry
                form.reset({
                    question_text: '',
                    question_type: 'mcq', // Keep current type? Or reset? Usually reset or keep. Let's reset to default or keep last used?
                    // Let's reset fully to avoid accidents.
                    points: 10,
                    options: ['', '', '', ''],
                    correctAnswer: 'A',
                    explanation: '',
                    hint: '',
                });
                onSuccess('add_another');
            } else {
                onSuccess();
            }
        } catch (error: any) {
            console.error('Error saving question:', error);
            form.setError('root', { message: error.message });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* ... existing fields ... */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2">
                        <FormField
                            control={form.control}
                            name="question_text"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-500">Question Text <span className="text-rose-500">*</span></FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="What is the capital of France?" {...field} className="min-h-[100px] border-2 border-slate-200 focus:ring-indigo-500 rounded-xl font-medium text-lg p-4" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                    <div className="space-y-4">
                        <FormField
                            control={form.control}
                            name="points"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-500">Points</FormLabel>
                                    <FormControl>
                                        <Input type="number" min="1" {...field} className="h-12 border-2 border-slate-200 focus:ring-indigo-500 rounded-xl font-bold" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="question_type"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-500">Type</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger className="h-12 border-2 border-slate-200 focus:ring-indigo-500 rounded-xl font-bold text-xs uppercase">
                                                <SelectValue />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent className="z-[100]">
                                            <SelectItem value="mcq">Multiple Choice</SelectItem>
                                            <SelectItem value="short_answer">Short Answer</SelectItem>
                                            <SelectItem value="file_upload">File Upload</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </div>

                <div className="h-px bg-slate-100" />

                {questionType === 'mcq' && (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-black uppercase tracking-tight text-slate-900">Answer Options</label>
                            <Button type="button" variant="outline" size="sm" onClick={() => append('')} className="text-[10px] font-bold uppercase tracking-widest">
                                <Plus size={14} className="mr-2" /> Add Option
                            </Button>
                        </div>

                        <div className="grid gap-3">
                            {form.watch('options')?.map((opt, index) => {
                                const letter = String.fromCharCode(65 + index);
                                const isCorrect = form.watch('correctAnswer') === letter;

                                return (
                                    <div key={index}
                                        onClick={() => form.setValue('correctAnswer', letter)}
                                        className={cn(
                                            "flex items-center gap-3 p-2 rounded-xl border-2 transition-all cursor-pointer",
                                            isCorrect ? "border-emerald-200 bg-emerald-50" : "border-slate-100 bg-white hover:border-indigo-100 hover:bg-slate-50"
                                        )}>
                                        <button
                                            type="button"
                                            className={cn(
                                                "w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs transition-colors shrink-0",
                                                isCorrect ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                                            )}
                                        >
                                            {letter}
                                        </button>

                                        <div className="flex-1">
                                            <Input
                                                value={opt}
                                                onClick={() => form.setValue('correctAnswer', letter)}
                                                onChange={(e) => {
                                                    const newOptions = [...(form.getValues('options') || [])];
                                                    newOptions[index] = e.target.value;
                                                    form.setValue('options', newOptions);
                                                }}
                                                placeholder={`Option ${letter}`}
                                                className="border-0 bg-transparent focus-visible:ring-0 font-medium px-0 h-9"
                                            />
                                            {isCorrect && (
                                                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-100 px-2 py-1 rounded-md whitespace-nowrap">
                                                    Correct Answer
                                                </span>
                                            )}
                                        </div>

                                        {index > 1 && (
                                            <Button type="button" variant="ghost" size="icon" onClick={() => {
                                                const currentOptions = form.getValues('options') || [];
                                                const newOptions = currentOptions.filter((_, i) => i !== index);
                                                form.setValue('options', newOptions);
                                            }} className="text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg h-8 w-8">
                                                <Trash2 size={14} />
                                            </Button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                        {form.formState.errors.options?.message && (
                            <p className="text-sm font-medium text-destructive">
                                {form.formState.errors.options?.message}
                            </p>
                        )}
                    </div>
                )}

                <div className="h-px bg-slate-100" />



                {form.formState.errors.root && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-600 p-3 rounded-xl text-xs font-bold">
                        {form.formState.errors.root.message}
                    </div>
                )}

                <div className="pt-4 flex gap-4 pb-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onCancel}
                        className="flex-1 h-12 border-2 border-slate-200 font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-slate-50"
                    >
                        Cancel
                    </Button>

                    {!initialData && (
                        <Button
                            type="button"
                            disabled={isSubmitting}
                            onClick={form.handleSubmit((data) => submitQuestion(data, true))}
                            className="flex-1 h-12 border-2 border-indigo-200 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 font-black uppercase tracking-widest text-[10px] rounded-xl active:translate-y-1 transition-all"
                        >
                            {isSubmitting ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <><Plus className="mr-2 h-4 w-4" /> Save & Add Another</>
                            )}
                        </Button>
                    )}

                    <Button
                        type="button"
                        onClick={form.handleSubmit((data) => submitQuestion(data, false))}
                        disabled={isSubmitting}
                        className="flex-1 h-12 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest text-[10px] rounded-xl border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 transition-all"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            initialData ? 'Save Changes' : 'Save Question'
                        )}
                    </Button>
                </div>
            </form>
        </Form>
    );
}
