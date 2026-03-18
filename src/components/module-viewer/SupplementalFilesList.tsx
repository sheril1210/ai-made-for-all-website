'use client'

import { ModuleFile } from '@/types/course'
import { FileText, Download, FileJson, FileType, Image } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { supabase } from '@/lib/supabase/client'

// Fallback if sonner is not available, we can use window.alert or custom toast
// Assuming sonner is not installed based on previous interaction, using alert for now or implement verified toast.
// Wait, previous interaction said sonner NOT available. I'll use Alert or similar.

import { useMarkSupplementaryViewed } from '@/hooks/useModuleProgress'

interface SupplementalFilesListProps {
    files: ModuleFile[]
    moduleId: string
    courseId: string
}

export function SupplementalFilesList({ files, moduleId, courseId }: SupplementalFilesListProps) {
    const { mutate: markSupplementaryViewed } = useMarkSupplementaryViewed()

    if (!files.length) return null

    const handleDownload = async (file: ModuleFile) => {
        // Mark as viewed immediately when clicked
        markSupplementaryViewed({ moduleId, courseId })

        // Strategy: Open window immediately before any async call to bypass popup blockers
        const newWindow = window.open('', '_blank');
        if (newWindow) {
            newWindow.document.write('<p>Preparing your resource document...</p>');
        }

        try {
            const { data, error } = await supabase.storage
                .from('course-documents')
                .createSignedUrl(file.file_url, 3600) // 1 hour expiry

            if (error) throw error
            if (!data?.signedUrl) throw new Error('Failed to generate download URL')

            if (newWindow) {
                newWindow.location.assign(data.signedUrl);
            } else {
                window.open(data.signedUrl, '_blank');
            }
        } catch (error) {
            console.error('Download error:', error)
            if (newWindow) newWindow.close();
            alert('Failed to download file: ' + (error instanceof Error ? error.message : 'Unknown error'))
        }
    }

    const getFileIcon = (mimeType: string) => {
        if (mimeType.includes('pdf')) return FileText
        if (mimeType.includes('json')) return FileJson
        if (mimeType.includes('image')) return Image
        return FileType
    }

    return (
        <div className="mt-12 pt-8 border-t border-slate-100">
            <h3 className="text-sm font-black uppercase text-slate-500 tracking-widest mb-4">Supplementary Resources</h3>
            <div className="grid gap-3">
                {files.map((file) => {
                    const Icon = getFileIcon(file.file_type)
                    return (
                        <div
                            key={file.id}
                            onClick={() => handleDownload(file)}
                            className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 group hover:border-indigo-100 hover:bg-indigo-50/30 transition-all cursor-pointer"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-white rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-indigo-500 group-hover:border-indigo-200 transition-colors">
                                    <Icon size={20} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-900">{file.file_name}</p>
                                    <p className="text-xs text-slate-500">{Math.round(file.file_size / 1024)} KB</p>
                                </div>
                            </div>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-slate-400 hover:text-indigo-600 hover:bg-indigo-100"
                            >
                                <Download size={16} />
                            </Button>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
