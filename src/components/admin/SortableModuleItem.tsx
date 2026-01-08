'use client';

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GripVertical, Edit, Trash2, Settings2, Video } from 'lucide-react';
import { type Module } from '@/types/course';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

interface SortableModuleItemProps {
    module: Module;
    onEdit: (module: Module) => void;
    onDelete: (module: Module) => void;
}

export function SortableModuleItem({
    module,
    onEdit,
    onDelete,
}: SortableModuleItemProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: module.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 50 : 'auto',
    };

    const router = useRouter();

    return (
        <div ref={setNodeRef} style={style} className={cn(
            "touch-none",
            isDragging && "opacity-50"
        )}>
            <Card className={cn(
                "p-5 transition-all duration-200 border-2",
                isDragging ? "border-indigo-500 shadow-2xl scale-[1.02] bg-white" : "border-slate-100 hover:border-slate-300 shadow-sm"
            )}>
                <div className="flex items-start gap-4">
                    <button
                        {...attributes}
                        {...listeners}
                        className="mt-1 p-1 hover:bg-slate-100 rounded cursor-grab active:cursor-grabbing text-slate-400 hover:text-indigo-600 transition-colors"
                        title="Drag to reorder"
                    >
                        <GripVertical size={20} />
                    </button>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                            <span className="text-xs font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded">
                                Unit {module.sequence}
                            </span>
                            <h3 className="font-black text-slate-900 truncate uppercase italic tracking-tight">
                                {module.sequence}. {module.title} {isDragging && <span className="text-indigo-600 animate-pulse ml-2">[DRAGGING...]</span>}
                            </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
                            <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Type:</span>
                                <span className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">
                                    {module.content_type === 'video' ? 'Video' : module.content_type === 'mixed' ? 'Mixed' : 'Text'}
                                </span>
                            </div>
                            <div className="w-1 h-1 bg-slate-300 rounded-full" />
                            <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Duration:</span>
                                <span className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">{module.estimated_duration} min</span>
                            </div>
                            <div className="w-1 h-1 bg-slate-300 rounded-full" />
                            <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Slug:</span>
                                <span className="text-[10px] font-bold text-indigo-600/70 tracking-tight">{module.slug}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Button
                            variant="default"
                            size="sm"
                            onClick={() => router.push(`/admin/courses/${module.course_id}/modules/${module.id}/edit`)}
                            className="h-10 px-4 gap-2 bg-indigo-600 border-b-4 border-indigo-800 hover:bg-indigo-500 text-white rounded-xl transition-all font-black uppercase text-[10px] tracking-widest whitespace-nowrap active:border-b-0 active:translate-y-1 shadow-lg shadow-indigo-500/20"
                        >
                            <Settings2 size={14} />
                            Edit Module
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onEdit(module)}
                            className="h-10 px-4 gap-2 border-slate-200 hover:border-slate-400 rounded-xl transition-all font-black uppercase text-[8px] tracking-widest whitespace-nowrap"
                            title="Quick Metadata Sync"
                        >
                            Quick Sync
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onDelete(module)}
                            className="h-10 w-10 p-0 border-slate-200 hover:border-rose-600 hover:text-rose-600 rounded-xl transition-all shadow-sm"
                        >
                            <Trash2 size={16} />
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
}
