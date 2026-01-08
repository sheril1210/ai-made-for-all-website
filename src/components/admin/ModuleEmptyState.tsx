'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Plus, BookOpen } from 'lucide-react';

interface ModuleEmptyStateProps {
    onAdd: () => void;
}

export function ModuleEmptyState({ onAdd }: ModuleEmptyStateProps) {
    return (
        <Card className="p-16 border-2 border-dashed border-slate-200 bg-slate-50/50 flex flex-col items-center justify-center text-center space-y-6 rounded-3xl">
            <div className="w-20 h-20 bg-white shadow-xl shadow-indigo-500/10 rounded-3xl flex items-center justify-center text-indigo-600">
                <BookOpen size={40} />
            </div>

            <div className="space-y-2 max-w-sm">
                <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tight">
                    No Modules Yet
                </h3>
                <p className="text-sm font-medium text-slate-500 tracking-tight px-4">
                    Break your course down into logical learning sequences. Start by adding your first module.
                </p>
            </div>

            <Button
                onClick={onAdd}
                className="h-14 px-8 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-indigo-500/20 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-3"
            >
                <Plus size={20} />
                Add Your First Module
            </Button>
        </Card>
    );
}
