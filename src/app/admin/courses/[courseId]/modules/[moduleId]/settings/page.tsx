'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    Loader2,
    Save,
    AlertCircle,
    CheckCircle2,
    Info,
    Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RichTextEditor } from '@/components/ui/RichTextEditor';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    getModuleById,
    updateModule,
    isModuleSlugUnique
} from '@/lib/db/modules';
import { moduleSchema } from '@/lib/validations/course';
import type { Module, ContentType } from '@/types/course';
import { cn } from '@/lib/utils';

export default function ModuleSettingsPage() {
    const params = useParams();
    const router = useRouter();
    const courseId = params.courseId as string;
    const moduleId = params.moduleId as string;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [module, setModule] = useState<Module | null>(null);
    const [success, setSuccess] = useState(false);

    // Form state
    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [description, setDescription] = useState('');
    const [contentType, setContentType] = useState<ContentType>('video');
    const [duration, setDuration] = useState('15');
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        loadData();
    }, [moduleId]);

    async function loadData() {
        try {
            setLoading(true);
            const { data, error } = await getModuleById(moduleId);
            if (error) throw error;

            if (data) {
                setModule(data);
                setTitle(data.title);
                setSlug(data.slug);
                setDescription(data.description || '');
                setContentType(data.content_type);
                setDuration((data.estimated_duration || 15).toString());
            }
        } catch (error) {
            console.error('Error loading module settings:', error);
        } finally {
            setLoading(false);
        }
    }

    async function handleSave() {
        setErrors({});
        setSuccess(false);

        const formData = {
            course_id: courseId,
            title,
            slug,
            description: description || undefined,
            content_type: contentType,
            estimated_duration: parseInt(duration),
        };

        const validation = moduleSchema.safeParse(formData);
        if (!validation.success) {
            const fieldErrors: Record<string, string> = {};
            validation.error.errors.forEach((err) => {
                if (err.path[0]) fieldErrors[err.path[0].toString()] = err.message;
            });
            setErrors(fieldErrors);
            return;
        }

        setSaving(true);
        try {
            const isUnique = await isModuleSlugUnique(courseId, slug, moduleId);
            if (!isUnique) {
                setErrors({ slug: 'This slug is already used in another module' });
                setSaving(false);
                return;
            }

            const res = await updateModule({ id: moduleId, ...formData, sequence: module?.sequence || 1 });
            if (res.error) throw res.error;

            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);

            // Revalidate layout/context
            router.refresh();
        } catch (error: any) {
            console.error('Error saving module settings:', error);
            setErrors({ general: error.message || 'Failed to save settings.' });
        } finally {
            setSaving(false);
        }
    }

    if (loading && !module) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-12">
            <div className="bg-white rounded-3xl border border-slate-100 p-10 space-y-10">
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <h2 className="text-xl font-black text-slate-900 uppercase italic tracking-tight">Technical Specifications</h2>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Metadata & Core Architecture</p>
                    </div>
                    {success && (
                        <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100 animate-in slide-in-from-right-2">
                            <CheckCircle2 size={16} />
                            <span className="text-[10px] font-black uppercase tracking-widest">Blueprint Saved</span>
                        </div>
                    )}
                </div>

                {errors.general && (
                    <div className="p-4 bg-rose-50 border-2 border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600">
                        <AlertCircle size={20} className="shrink-0" />
                        <span className="text-xs font-black uppercase tracking-widest">{errors.general}</span>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Title */}
                    <div className="md:col-span-2 space-y-3">
                        <Label htmlFor="title" className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">
                            Module Title *
                        </Label>
                        <Input
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className={cn(
                                "h-14 border-2 border-slate-100 focus:ring-4 focus:ring-indigo-500/10 rounded-2xl font-bold transition-all",
                                errors.title && "border-rose-400 bg-rose-50"
                            )}
                        />
                        {errors.title && <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest px-2">{errors.title}</p>}
                    </div>

                    {/* Slug */}
                    <div className="space-y-3">
                        <Label htmlFor="slug" className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">
                            URL Slug *
                        </Label>
                        <Input
                            id="slug"
                            value={slug}
                            onChange={(e) => setSlug(e.target.value)}
                            className={cn(
                                "h-14 border-2 border-slate-100 focus:ring-4 focus:ring-indigo-500/10 rounded-2xl font-bold bg-slate-50/50 transition-all",
                                errors.slug && "border-rose-400 bg-rose-50"
                            )}
                        />
                        {errors.slug && <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest px-2">{errors.slug}</p>}
                    </div>

                    {/* Content Type */}
                    <div className="space-y-3">
                        <Label htmlFor="type" className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">
                            Content Medium *
                        </Label>
                        <Select value={contentType} onValueChange={(v: ContentType) => setContentType(v)}>
                            <SelectTrigger className="h-14 border-2 border-slate-100 rounded-2xl font-bold bg-white focus:ring-4 focus:ring-indigo-500/10">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-2 border-slate-100">
                                <SelectItem value="video" className="font-bold uppercase tracking-widest text-[10px]">Video Intensive</SelectItem>
                                <SelectItem value="text" className="font-bold uppercase tracking-widest text-[10px]">Textual Theory</SelectItem>
                                <SelectItem value="mixed" className="font-bold uppercase tracking-widest text-[10px]">Mixed/Hybrid</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Duration */}
                    <div className="space-y-3">
                        <Label htmlFor="duration" className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">
                            Estimated Duration (MINS) *
                        </Label>
                        <div className="relative">
                            <Input
                                id="duration"
                                type="number"
                                value={duration}
                                onChange={(e) => setDuration(e.target.value)}
                                className="h-14 border-2 border-slate-100 focus:ring-4 focus:ring-indigo-500/10 rounded-2xl font-bold pr-12"
                            />
                            <Clock className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                        </div>
                    </div>

                    {/* Description */}
                    <div className="md:col-span-2 space-y-3">
                        <Label htmlFor="description" className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">
                            Description
                        </Label>
                        <div className="border-2 border-slate-100 rounded-2xl overflow-hidden focus-within:border-indigo-500/50 transition-all">
                            <RichTextEditor
                                value={description}
                                onChange={setDescription}
                            />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <Button
                        onClick={handleSave}
                        disabled={saving}
                        className="h-14 px-10 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-indigo-500/20 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-3"
                    >
                        {saving ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                            <Save size={18} />
                        )}
                        Sync Blueprint
                    </Button>
                </div>
            </div>

            {/* Warning Area */}
            <div className="bg-amber-50 border-2 border-amber-100 rounded-3xl p-8 flex items-start gap-4">
                <AlertCircle size={24} className="text-amber-600 shrink-0 mt-1" />
                <div className="space-y-1">
                    <p className="text-[10px] font-black text-amber-900 uppercase tracking-widest">Architectural Persistence Warning</p>
                    <p className="text-[10px] font-bold text-amber-700/80 uppercase tracking-tight leading-relaxed">
                        Modifying the URL slug will break old links distributed to students. Ensure that any
                        external references are updated after executing a slug mutation.
                    </p>
                </div>
            </div>
        </div>
    );
}
