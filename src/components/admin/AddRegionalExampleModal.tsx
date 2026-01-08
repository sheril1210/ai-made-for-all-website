'use client';

import { useState, useEffect } from 'react';
import {
    X,
    CheckCircle2,
    Loader2,
    Globe,
    FileText,
    ListOrdered
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AccessibleModal } from '@/components/ui/AccessibleModal';
import { RichTextEditor } from '@/components/ui/RichTextEditor';
import { upsertRegionalContent } from '@/lib/db/regional-content';
import { cn } from '@/lib/utils';
import type { RegionalContent, Region, RegionalContentType } from '@/types/course';

interface AddRegionalExampleModalProps {
    isOpen: boolean;
    onClose: () => void;
    moduleId: string;
    initialData?: RegionalContent;
    onSuccess?: () => void;
}

export function AddRegionalExampleModal({
    isOpen,
    onClose,
    moduleId,
    initialData,
    onSuccess
}: AddRegionalExampleModalProps) {
    const [loading, setLoading] = useState(false);
    const [region, setRegion] = useState<Region>(initialData?.region || 'UAE');
    const [contentType, setContentType] = useState<RegionalContentType>(initialData?.content_type || 'case_study');
    const [title, setTitle] = useState(initialData?.title || '');
    const [content, setContent] = useState(initialData?.content || '');
    const [sequence, setSequence] = useState(initialData?.sequence || 1);

    // Sync state when initialData changes
    useEffect(() => {
        if (initialData) {
            setRegion(initialData.region || 'UAE');
            setContentType(initialData.content_type || 'case_study');
            setTitle(initialData.title || '');
            setContent(initialData.content || '');
            setSequence(initialData.sequence || 1);
        } else {
            // Reset for new
            setRegion('UAE');
            setContentType('case_study');
            setTitle('');
            setContent('');
            setSequence(1);
        }
    }, [initialData, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { error } = await upsertRegionalContent({
                id: initialData?.id,
                module_id: moduleId,
                region,
                content_type: contentType,
                title,
                content,
                sequence
            });

            if (error) throw error;

            if (onSuccess) onSuccess();
            onClose();
        } catch (err: any) {
            alert('Error saving regional content: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const isValid = title.trim() && content.trim();

    const regionOptions: { id: Region; label: string; icon: string }[] = [
        { id: 'UAE', label: 'UAE', icon: '🇦🇪' },
        { id: 'India', label: 'India', icon: '🇮🇳' },
        { id: 'Global', label: 'Global', icon: '🌍' }
    ];

    const typeOptions: { id: RegionalContentType; label: string }[] = [
        { id: 'case_study', label: 'Case Study' },
        { id: 'real_world_example', label: 'Real-World Example' },
        { id: 'cultural_context', label: 'Cultural Context' }
    ];

    return (
        <AccessibleModal
            isOpen={isOpen}
            onClose={onClose}
            title={initialData?.id ? 'Edit Regional Example' : 'Add Regional Example'}
            className="max-w-4xl p-0 overflow-hidden bg-white border-0 shadow-2xl rounded-3xl"
        >
            <form onSubmit={handleSubmit} className="flex flex-col h-full max-h-[85vh]">
                {/* Scrollable Content */}
                <div className="p-8 space-y-10 overflow-y-auto custom-scrollbar">
                    {/* Region & Type Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Target Region */}
                        <div className="space-y-4">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                <Globe size={14} className="text-indigo-600" />
                                Target Region *
                            </Label>
                            <div className="flex flex-wrap gap-2">
                                {regionOptions.map((opt) => (
                                    <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() => setRegion(opt.id)}
                                        className={cn(
                                            "flex items-center gap-2 px-5 py-3 rounded-xl border-2 font-black uppercase tracking-widest text-[10px] transition-all",
                                            region === opt.id
                                                ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                                                : "border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200"
                                        )}
                                    >
                                        <span className="text-xl">{opt.icon}</span>
                                        {opt.label}
                                        {region === opt.id && <CheckCircle2 size={14} className="ml-1" />}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Content Type */}
                        <div className="space-y-4">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                <FileText size={14} className="text-indigo-600" />
                                Content Type *
                            </Label>
                            <div className="flex flex-wrap gap-2">
                                {typeOptions.map((opt) => (
                                    <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() => setContentType(opt.id)}
                                        className={cn(
                                            "px-4 py-3 rounded-xl border-2 font-black uppercase tracking-widest text-[10px] transition-all",
                                            contentType === opt.id
                                                ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                                                : "border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200"
                                        )}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Title */}
                    <div className="space-y-4">
                        <Label htmlFor="example-title" className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Title *
                        </Label>
                        <Input
                            id="example-title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. AI in Dubai Smart City Initiative"
                            className="h-14 border-slate-200 focus:ring-4 focus:ring-indigo-500/10 rounded-xl font-bold bg-slate-50/50"
                            required
                        />
                    </div>

                    {/* Content Editor */}
                    <div className="space-y-4">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Regional Content *
                        </Label>
                        <div className="rounded-2xl overflow-hidden border-2 border-slate-100 bg-white shadow-inner min-h-[300px]">
                            <RichTextEditor
                                value={content}
                                onChange={setContent}
                                placeholder="Describe the regional case study or example in detail..."
                            />
                        </div>
                    </div>

                    {/* Sequence */}
                    <div className="space-y-4 max-w-xs">
                        <Label htmlFor="example-sequence" className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                            <ListOrdered size={14} className="text-indigo-600" />
                            Sequence Position
                        </Label>
                        <Input
                            id="example-sequence"
                            type="number"
                            min="1"
                            value={sequence}
                            onChange={(e) => setSequence(parseInt(e.target.value) || 1)}
                            className="h-14 border-slate-200 focus:ring-4 focus:ring-indigo-500/10 rounded-xl font-bold bg-slate-50/50"
                        />
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-1">
                            Position within the selected region's examples
                        </p>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-8 bg-slate-900 flex items-center justify-between">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={onClose}
                        className="h-14 px-8 text-slate-400 hover:text-white hover:bg-white/5 font-black uppercase tracking-widest rounded-2xl transition-all"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={!isValid || loading}
                        className="h-14 px-10 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-indigo-500/20 disabled:bg-slate-700 disabled:shadow-none transition-all border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1"
                    >
                        {loading ? (
                            <div className="flex items-center gap-2">
                                <Loader2 size={16} className="animate-spin" />
                                Processing
                            </div>
                        ) : (
                            initialData?.id ? 'Update Example' : 'Add Example'
                        )}
                    </Button>
                </div>
            </form>
        </AccessibleModal>
    );
}
