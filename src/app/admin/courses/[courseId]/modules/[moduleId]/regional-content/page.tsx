'use client';

import { useParams } from 'next/navigation';
import { RegionalContentManager } from '@/components/admin/RegionalContentManager';

export default function ModuleRegionalContentPage() {
    const params = useParams();
    const moduleId = params.moduleId as string;

    return (
        <div className="max-w-4xl mx-auto">
            <RegionalContentManager
                moduleId={moduleId}
            />
        </div>
    );
}
