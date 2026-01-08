'use client';

import { useState, useEffect } from 'react';
import {
    Globe,
    Plus,
    MoreVertical,
    Edit,
    Trash2,
    Eye,
    GripVertical,
    Info,
    AlertCircle,
    Loader2,
    CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
    getRegionalContentByModuleId,
    deleteRegionalContent
} from '@/lib/db/regional-content';
import type { RegionalContent, Region, RegionalContentType } from '@/types/course';
import { AddRegionalExampleModal } from './AddRegionalExampleModal';
import { RegionalPreviewModal } from './RegionalPreviewModal';

interface RegionalContentManagerProps {
    moduleId: string;
    onUpdate?: () => void;
}

export function RegionalContentManager({ moduleId, onUpdate }: RegionalContentManagerProps) {
    const [content, setContent] = useState<RegionalContent[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Modals state
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingExample, setEditingExample] = useState<RegionalContent | null>(null);
    const [previewingExample, setPreviewingExample] = useState<RegionalContent | null>(null);

    useEffect(() => {
        loadContent();
    }, [moduleId]);

    async function loadContent() {
        setLoading(true);
        const { data, error } = await getRegionalContentByModuleId(moduleId);
        if (error) {
            setError(error.message);
        } else {
            setContent(data || []);
            setError(null);
        }
        setLoading(false);
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this regional example?')) return;

        const { success, error } = await deleteRegionalContent(id);
        if (success) {
            loadContent();
            if (onUpdate) onUpdate();
        } else {
            alert('Failed to delete: ' + error?.message);
        }
    };

    const handleEdit = (example: RegionalContent) => {
        setEditingExample(example);
        setIsAddModalOpen(true);
    };

    const handlePreview = (example: RegionalContent) => {
        setPreviewingExample(example);
    };

    const regions: { id: Region; label: string; icon: string; bg: string; text: string; border: string }[] = [
        { id: 'UAE', label: 'UAE-Specific Examples', icon: '🇦🇪', bg: 'bg-emerald-50/50', text: 'text-emerald-700', border: 'border-emerald-100' },
        { id: 'India', label: 'India-Specific Examples', icon: '🇮🇳', bg: 'bg-orange-50/50', text: 'text-orange-700', border: 'border-orange-100' },
        { id: 'Global', label: 'Global Examples', icon: '🌍', bg: 'bg-indigo-50/50', text: 'text-indigo-700', border: 'border-indigo-100' }
    ];

    if (loading && content.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Loading Regional Context...</p>
            </div>
        );
    }

    return (
        <div className="space-y-12">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-50 p-8 rounded-3xl border border-slate-100">
                <div className="space-y-2">
                    <h2 className="text-2xl font-black text-slate-900 uppercase italic tracking-tight">Regional Content Configuration</h2>
                    <p className="text-xs font-bold text-slate-500 max-w-xl leading-relaxed">
                        Target students will see examples relevant to their region first, followed by global examples.
                        This ensures maximum cultural relevance for learners in the UAE and India.
                    </p>
                </div>
                <Button
                    onClick={() => {
                        setEditingExample(null);
                        setIsAddModalOpen(true);
                    }}
                    className="h-14 px-8 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-indigo-500/20 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-3 shrink-0"
                >
                    <Plus size={20} />
                    Add Example
                </Button>
            </div>

            {/* Regional Sections */}
            <div className="space-y-16">
                {regions.map((region) => {
                    const regionContent = content.filter(item => item.region === region.id);

                    return (
                        <section key={region.id} className="space-y-6">
                            <div className="flex items-center gap-4">
                                <span className="text-3xl">{region.icon}</span>
                                <div className="flex-1">
                                    <h3 className={cn("text-sm font-black uppercase tracking-widest flex items-center gap-3", region.text)}>
                                        {region.label}
                                        <div className={cn("flex-1 h-px", region.bg.replace('50/50', '200'))}></div>
                                    </h3>
                                </div>
                            </div>

                            <div className="grid gap-4">
                                {regionContent.length > 0 ? (
                                    regionContent.map((item) => (
                                        <Card key={item.id} className="group relative border-2 border-slate-100 hover:border-indigo-200 transition-all rounded-2xl overflow-hidden bg-white shadow-sm hover:shadow-xl hover:shadow-indigo-500/5">
                                            <div className="p-6 flex items-start gap-4">
                                                <div className="p-3 bg-slate-50 rounded-xl text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors shrink-0">
                                                    <GripVertical size={20} className="cursor-grab" />
                                                </div>

                                                <div className="flex-1 min-w-0 space-y-2">
                                                    <div className="flex items-center gap-3">
                                                        <h4 className="text-sm font-black text-slate-900 uppercase italic tracking-tight truncate">
                                                            {item.title}
                                                        </h4>
                                                        <span className="text-[8px] font-black uppercase tracking-widest bg-slate-100 text-slate-500 px-2 py-0.5 rounded border border-slate-200">
                                                            {item.content_type.replace(/_/g, ' ')}
                                                        </span>
                                                        <span className="text-[8px] font-black uppercase tracking-widest text-indigo-500">
                                                            Sequence: {item.sequence}
                                                        </span>
                                                    </div>

                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate line-clamp-1">
                                                        {item.content.replace(/<[^>]*>/g, '')}
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handlePreview(item)}
                                                        className="h-9 px-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all gap-2"
                                                    >
                                                        <Eye size={14} />
                                                        Preview
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleEdit(item)}
                                                        className="h-9 px-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all gap-2"
                                                    >
                                                        <Edit size={14} />
                                                        Edit
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleDelete(item.id)}
                                                        className="h-9 px-3 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all gap-2"
                                                    >
                                                        <Trash2 size={14} />
                                                        Delete
                                                    </Button>
                                                </div>
                                            </div>
                                        </Card>
                                    ))
                                ) : (
                                    <div className={cn("border-2 border-dashed rounded-2xl p-8 text-center space-y-2 transition-colors", region.border)}>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                            No {region.id.toLowerCase()} content curated for this module
                                        </p>
                                        <button
                                            onClick={() => {
                                                setEditingExample({ region: region.id } as any);
                                                setIsAddModalOpen(true);
                                            }}
                                            className={cn("text-[9px] font-black uppercase tracking-widest hover:underline", region.text.replace('700', '600'))}
                                        >
                                            + CURATE FIRST EXAMPLE
                                        </button>
                                    </div>
                                )}
                            </div>
                        </section>
                    );
                })}
            </div>

            {/* Info Message */}
            <div className="bg-slate-900 rounded-3xl p-8 flex items-start gap-6 border border-white/5 shadow-2xl">
                <div className="w-12 h-12 bg-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-400 shrink-0">
                    <Info size={24} />
                </div>
                <div className="space-y-2">
                    <p className="text-xs font-black text-white uppercase tracking-widest">Architectural Logic Reminder</p>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight leading-relaxed max-w-3xl">
                        Regional examples are prioritized based on the user's primary region setting. If a student is in the UAE,
                        they will see UAE examples first, followed by Global content. India examples will be hidden unless
                        specifically requested. Global content is the shared baseline for all regions.
                    </p>
                </div>
            </div>

            {/* Modals */}
            <AddRegionalExampleModal
                isOpen={isAddModalOpen}
                onClose={() => {
                    setIsAddModalOpen(false);
                    setEditingExample(null);
                }}
                moduleId={moduleId}
                initialData={editingExample || undefined}
                onSuccess={() => {
                    loadContent();
                    if (onUpdate) onUpdate();
                }}
            />

            <RegionalPreviewModal
                isOpen={!!previewingExample}
                onClose={() => setPreviewingExample(null)}
                example={previewingExample}
            />
        </div>
    );
}
