'use client';

import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { QuestionForm } from './QuestionForm';
import { Question } from '@/types/assessment';

interface QuestionFormDialogProps {
    isOpen: boolean;
    onClose: () => void;
    assessmentId: string;
    questionToEdit: Question | null;
    nextSequence: number;
    onSuccess: (action?: 'add_another') => void;
}

export function QuestionFormDialog({
    isOpen,
    onClose,
    assessmentId,
    questionToEdit,
    nextSequence,
    onSuccess
}: QuestionFormDialogProps) {
    console.log('QuestionFormDialog rendering. questionToEdit:', questionToEdit);
    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-3xl rounded-3xl p-0 overflow-hidden border-0 shadow-2xl h-[85vh] flex flex-col z-[60]">
                <div className="bg-indigo-600 p-6 shrink-0">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-black text-white uppercase italic tracking-tight">
                            {questionToEdit ? 'Edit Question' : 'Add Question'}
                        </DialogTitle>
                        <DialogDescription className="text-indigo-100 font-bold uppercase tracking-widest text-[10px]">
                            {questionToEdit ? 'Update existing question' : 'Create a new question for this assessment'}
                        </DialogDescription>
                    </DialogHeader>
                </div>

                <div className="flex-1 overflow-y-auto bg-white p-8">
                    <QuestionForm
                        key={questionToEdit?.id || 'new'}
                        assessmentId={assessmentId}
                        initialData={questionToEdit}
                        onSuccess={onSuccess}
                        onCancel={onClose}
                        nextSequence={nextSequence}
                    />
                </div>
            </DialogContent>
        </Dialog>
    );
}
