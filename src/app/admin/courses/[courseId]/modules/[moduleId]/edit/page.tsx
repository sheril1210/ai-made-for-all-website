'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { getModuleById } from '@/lib/db/modules';
import { ModuleContentUpload } from '@/components/admin/ModuleContentUpload';
import type { Module } from '@/types/course';

export default function ModuleContentPage() {
    const params = useParams();
    const courseId = params.courseId as string;
    const moduleId = params.moduleId as string;

    const [loading, setLoading] = useState(true);
    const [module, setModule] = useState<Module | null>(null);

    useEffect(() => {
        loadData();
    }, [moduleId]);

    async function loadData() {
        try {
            setLoading(true);
            const { data, error } = await getModuleById(moduleId);
            if (error) throw error;
            setModule(data);
        } catch (error) {
            console.error('Error loading module:', error);
        } finally {
            setLoading(false);
        }
    }

    if (loading && !module) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
            </div>
        );
    }

    if (!module) return null;

    return (
        <div className="max-w-4xl mx-auto">
            <ModuleContentUpload
                courseId={courseId}
                module={module}
                onUpdate={loadData}
                defaultTab="content"
            />
        </div>
    );
}
