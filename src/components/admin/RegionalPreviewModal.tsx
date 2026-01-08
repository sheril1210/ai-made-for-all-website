'use client';

import {
    X,
    Globe,
    FileText,
    ArrowLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AccessibleModal } from '@/components/ui/AccessibleModal';
import { cn } from '@/lib/utils';
import type { RegionalContent } from '@/types/course';

interface RegionalPreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    example: RegionalContent | null;
}

export function RegionalPreviewModal({
    isOpen,
    onClose,
    example
}: RegionalPreviewModalProps) {
    if (!example) return null;

    const regionFlags = {
        UAE: '🇦🇪',
        India: '🇮🇳',
        Global: '🌍'
    };

    return (
        <AccessibleModal
            isOpen={isOpen}
            onClose={onClose}
            title={`Preview: ${example.title}`}
            className="max-w-4xl p-0 overflow-hidden bg-slate-50 border-0 shadow-2xl rounded-3xl"
        >
            <div className="flex flex-col h-full max-h-[85vh]">
                {/* Header Meta */}
                <div className="bg-white border-b border-slate-100 p-8 space-y-4">
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl border border-indigo-100">
                            <span className="text-xl">{regionFlags[example.region]}</span>
                            <span className="text-[10px] font-black uppercase tracking-widest">{example.region} Region</span>
                        </div>
                        <div className="flex items-center gap-2 bg-slate-100 text-slate-500 px-4 py-2 rounded-xl border border-slate-200 font-black uppercase text-[10px] tracking-widest">
                            <FileText size={14} />
                            {example.content_type.replace(/_/g, ' ')}
                        </div>
                        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl border border-emerald-100 font-black uppercase text-[10px] tracking-widest">
                            Sequence #{example.sequence}
                        </div>
                    </div>
                </div>

                {/* Content Preview */}
                <div className="flex-1 p-10 overflow-y-auto custom-scrollbar">
                    <div className="max-w-2xl mx-auto space-y-8">
                        <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tight leading-tight border-l-8 border-indigo-600 pl-6">
                            {example.title}
                        </h3>

                        <div className="h-px bg-slate-200 w-full" />

                        <div
                            className="prose prose-slate prose-lg max-w-none prose-headings:uppercase prose-headings:italic prose-headings:font-black prose-p:font-medium prose-p:text-slate-600"
                            dangerouslySetInnerHTML={{ __html: example.content }}
                        />
                    </div>
                </div>

                {/* Footer Notice */}
                <div className="p-8 bg-slate-900 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400">
                            <Globe size={20} />
                        </div>
                        <div className="space-y-0.5">
                            <p className="text-[9px] font-black text-white uppercase tracking-widest">Learner POV Rendering</p>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">
                                This is exactly how students from the <span className="text-indigo-400">{example.region}</span> region will see this content.
                            </p>
                        </div>
                    </div>
                    <Button
                        onClick={onClose}
                        className="h-12 px-8 bg-white/10 hover:bg-white text-slate-300 hover:text-slate-900 font-black uppercase tracking-widest rounded-xl transition-all border border-white/5 active:translate-y-1"
                    >
                        Close Preview
                    </Button>
                </div>
            </div>
        </AccessibleModal>
    );
}
