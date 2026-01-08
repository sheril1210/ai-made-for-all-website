'use client';

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

export default function ModuleRedirectPage() {
    const router = useRouter();
    const params = useParams();
    const courseId = params.courseId as string;
    const moduleId = params.moduleId as string;

    useEffect(() => {
        router.replace(`/admin/courses/${courseId}/modules/${moduleId}/edit`);
    }, [courseId, moduleId, router]);

    return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
    );
}
