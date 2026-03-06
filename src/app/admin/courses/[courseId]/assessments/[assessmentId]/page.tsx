'use client';

// Prevent static generation - requires admin authentication
export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
    ArrowLeft,
    Plus,
    Loader2,
    GripVertical,
    Pencil,
    Trash2,
    Save,
    CheckCircle2
} from 'lucide-react';
import {
    Card,
    CardContent
} from '@/components/ui/card';
import { createClient } from '@/lib/supabase/client';
import { getAssessmentById, getAssessmentQuestions, deleteQuestion, reorderQuestions, updateAssessment } from '@/lib/db/assessments';
import { Assessment, Question } from '@/types/assessment';
import { QuestionFormDialog } from '@/components/admin/QuestionFormDialog';

import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Sortable Item Component
function SortableQuestion({
    question,
    index,
    onEdit,
    onDelete
}: {
    question: Question,
    index: number,
    onEdit: (q: Question) => void,
    onDelete: (id: string) => void
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id: question.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div ref={setNodeRef} style={style} className="group flex items-start gap-4 p-4 bg-white border border-slate-200 rounded-2xl shadow-sm mb-3">
            <div {...attributes} {...listeners} className="mt-1 text-slate-300 hover:text-slate-600 cursor-grab active:cursor-grabbing">
                <GripVertical size={20} />
            </div>

            <div className="flex-1 space-y-2">
                <div className="flex items-start justify-between">
                    <div className="space-y-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-md">
                            Question {index + 1} • {question.question_type}
                        </span>
                        <p className="font-bold text-slate-900 text-sm line-clamp-2">
                            {question.question_text}
                        </p>
                    </div>
                </div>

                {/* Question Preview Logic */}
                {question.question_type === 'mcq' && question.question_metadata?.options && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-4 border-l-2 border-slate-100">
                        {question.question_metadata.options.map((opt: string, i: number) => {
                            const isCorrect = String.fromCharCode(65 + i) === question.question_metadata?.correctAnswer;
                            return (
                                <div key={i} className={cn(
                                    "text-xs px-3 py-2 rounded-lg border flex items-center gap-2",
                                    isCorrect ? "bg-emerald-50 border-emerald-100 text-emerald-700 font-bold" : "bg-slate-50 border-slate-100 text-slate-500"
                                )}>
                                    <span className="w-4 h-4 rounded-full border flex items-center justify-center text-[9px] uppercase">
                                        {String.fromCharCode(65 + i)}
                                    </span>
                                    {opt}
                                    {isCorrect && <CheckCircle2 size={12} className="ml-auto" />}
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>

            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" onClick={() => onEdit(question)} className="h-8 w-8 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg">
                    <Pencil size={14} />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => onDelete(question.id)} className="h-8 w-8 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg">
                    <Trash2 size={14} />
                </Button>
            </div>
        </div>
    );
}

export default function AssessmentQuestionsPage() {
    const router = useRouter();
    const params = useParams();
    const courseId = params.courseId as string;
    const assessmentId = params.assessmentId as string;
    const supabase = createClient();

    const [loading, setLoading] = useState(true);
    const [assessment, setAssessment] = useState<Assessment | null>(null);
    const [questions, setQuestions] = useState<Question[]>([]);

    // Dialog States
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    const [editQuestion, setEditQuestion] = useState<Question | null>(null);

    // Dnd Sensors
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    useEffect(() => {
        loadData();
    }, [assessmentId]);

    async function loadData() {
        try {
            setLoading(true);
            const [assessmentRes, questionsRes] = await Promise.all([
                getAssessmentById(assessmentId, supabase),
                getAssessmentQuestions(assessmentId, supabase)
            ]);

            if (assessmentRes.error) throw assessmentRes.error;
            // Note: getAssessmentQuestions filters out metadata for students. 
            // We need a version that fetches EVERYTHING for admin.
            // Oh right, `getAssessmentQuestions` in `assessments.ts` explicitly removes correct answers!
            // I need to update `assessments.ts` or make a direct query here for admin purposes.
            // Let's make a direct query here to avoid breaking the student function or leaking data.
            // Actually, I should add an `isAdmin` flag or a separate admin function.
            // For now, I'll fetch directly to be safe.

            const { data: adminQuestions, error: qError } = await supabase
                .from('questions')
                .select('*')
                .eq('assessment_id', assessmentId)
                .is('deleted_at', null)
                .order('sequence', { ascending: true });

            if (qError) throw qError;

            setAssessment(assessmentRes.data);
            setQuestions(adminQuestions || []);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    }

    // Drag End Handler
    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;

        if (active.id !== over?.id) {
            setQuestions((items) => {
                const oldIndex = items.findIndex((item) => item.id === active.id);
                const newIndex = items.findIndex((item) => item.id === over?.id);

                const newItems = arrayMove(items, oldIndex, newIndex);

                // Save new order
                const updates = newItems.map((item, index) => ({
                    id: item.id,
                    sequence: index
                }));
                reorderQuestions(updates, supabase); // optimistic update

                return newItems;
            });
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Delete this question?')) return;
        try {
            const { success, error } = await deleteQuestion(id, supabase);
            if (!success) throw error;
            loadData(); // reload to refresh list
        } catch (e: any) {
            alert('Error deleting: ' + e.message);
        }
    }

    async function handleStatusChange(status: 'draft' | 'published') {
        if (!assessment) return;
        const previousStatus = assessment.status;

        try {
            // Optimistic update
            setAssessment({ ...assessment, status });

            // Show loading toast (optional, but good for feedback)
            const toastId = toast.loading(`Updating status to ${status}...`);

            const { error } = await updateAssessment(assessment.id, { status }, supabase);

            if (error) throw error;

            // Success
            toast.dismiss(toastId);
            toast.success(`Assessment ${status === 'published' ? 'published' : 'unpublished'} successfully!`);

            // Refresh parent or reload
            loadData();
            router.refresh();

        } catch (err: any) {
            console.error('Error updating status:', err);

            // Revert optimistic update
            setAssessment({ ...assessment, status: previousStatus });

            toast.error('Failed to update status', {
                description: err.message
            });
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="animate-spin text-indigo-600" size={32} />
            </div>
        );
    }

    if (!assessment) return <div>Assessment not found</div>;

    return (
        <div className="container mx-auto py-8 px-4 max-w-5xl animate-in fade-in duration-500">
            {/* Header */}
            <div className="mb-8 space-y-6">
                <Button
                    variant="ghost"
                    onClick={() => router.push(`/admin/courses/${courseId}/assessments`)}
                    className="pl-0 hover:bg-transparent hover:text-indigo-600 text-slate-400 font-bold uppercase tracking-widest text-[10px] transition-colors"
                >
                    <ArrowLeft size={16} className="mr-2" />
                    Back to Assessments
                </Button>

                <div className="flex items-end justify-between">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic flex items-center gap-3">
                            {assessment.title}
                        </h1>
                        <p className="text-slate-500 font-medium mt-1">
                            Managing questions • {questions.length} total • {questions.reduce((acc, q) => acc + q.points, 0)} points
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {assessment.status === 'published' ? (
                            <Button
                                onClick={() => handleStatusChange('draft')}
                                variant="outline"
                                className="border-2 border-amber-200 text-amber-600 hover:bg-amber-50 font-black uppercase tracking-widest text-[10px] rounded-xl h-12 px-6"
                            >
                                Unpublish
                            </Button>
                        ) : (
                            <Button
                                onClick={() => handleStatusChange('published')}
                                className="bg-slate-900 hover:bg-slate-800 text-white font-black uppercase tracking-widest text-[10px] rounded-xl shadow-lg shadow-slate-900/20 border-b-4 border-black active:border-b-0 active:translate-y-1 transition-all h-12 px-6"
                            >
                                Publish Now
                            </Button>
                        )}

                        <Button
                            onClick={() => setIsCreateOpen(true)}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest text-[10px] rounded-xl shadow-lg shadow-indigo-500/20 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 transition-all h-12 px-6"
                        >
                            <Plus size={16} className="mr-2" />
                            Add Question
                        </Button>
                    </div>
                </div>
            </div>

            <div className="max-w-3xl mx-auto">
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                >
                    <SortableContext
                        items={questions.map(q => q.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        {questions.length === 0 ? (
                            <div className="bg-slate-50 border-2 border-slate-100 border-dashed rounded-3xl p-12 text-center text-slate-400">
                                <p className="font-bold uppercase tracking-widest text-xs">No questions yet</p>
                            </div>
                        ) : (
                            questions.map((question, index) => (
                                <SortableQuestion
                                    key={question.id}
                                    question={question}
                                    index={index}
                                    onEdit={setEditQuestion}
                                    onDelete={handleDelete}
                                />
                            ))
                        )}
                    </SortableContext>
                </DndContext>
            </div>

            {/* Question Form Dialog */}
            <QuestionFormDialog
                isOpen={isCreateOpen || !!editQuestion}
                onClose={() => {
                    setIsCreateOpen(false);
                    setEditQuestion(null);
                }}
                assessmentId={assessmentId}
                questionToEdit={editQuestion}
                onSuccess={(action) => {
                    loadData();
                    if (action !== 'add_another') {
                        setIsCreateOpen(false);
                        setEditQuestion(null);
                    }
                }}
                nextSequence={questions.length}
            />
        </div>
    )
}
