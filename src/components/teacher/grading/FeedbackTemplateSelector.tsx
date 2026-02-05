'use client'

import { useState, useEffect } from 'react'
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog"
import { Trash2, Plus, Quote } from 'lucide-react'
import { getTeacherFeedbackTemplates, createTeacherFeedbackTemplate, deleteTeacherFeedbackTemplate, FeedbackTemplate } from '@/lib/actions/teacher-grading'
import { toast } from 'sonner'
import { ScrollArea } from '@/components/ui/scroll-area'

interface FeedbackTemplateSelectorProps {
    onSelectTemplate: (text: string) => void
    currentFeedbackText: string
}

const COMMON_TEMPLATES = [
    { title: "Excellent Work", text: "Excellent work! You have shown a strong understanding of this concept." },
    { title: "Good Effort", text: "Good effort. Review the core definitions to strengthen your answer." },
    { title: "Missing Details", text: "You are on the right track, but missing some key details. Please expand on your explanation." },
    { title: "Incorrect Concept", text: "This answer indicates a misunderstanding of the concept. Please review the lecture notes." },
]

export function FeedbackTemplateSelector({ onSelectTemplate, currentFeedbackText }: FeedbackTemplateSelectorProps) {
    const [templates, setTemplates] = useState<FeedbackTemplate[]>([])
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [newTemplateName, setNewTemplateName] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    // Load templates on mount
    useEffect(() => {
        loadTemplates()
    }, [])

    const loadTemplates = async () => {
        const { data } = await getTeacherFeedbackTemplates()
        if (data) setTemplates(data)
    }

    const handleCreateTemplate = async () => {
        if (!newTemplateName.trim() || !currentFeedbackText.trim()) return

        setIsLoading(true)
        const { success, data, error } = await createTeacherFeedbackTemplate({
            template_name: newTemplateName,
            template_text: currentFeedbackText
        })
        setIsLoading(false)

        if (success && data) {
            setTemplates([data, ...templates])
            setIsCreateOpen(false)
            setNewTemplateName('')
            toast.success("Template Saved")
        } else {
            toast.error("Failed to save template", { description: error })
        }
    }

    const handleDeleteTemplate = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation() // Prevent selection when clicking delete

        // Optimistic update
        const prevTemplates = [...templates]
        setTemplates(templates.filter(t => t.id !== id))

        const { success } = await deleteTeacherFeedbackTemplate(id)
        if (!success) {
            setTemplates(prevTemplates)
            toast.error("Failed to delete template")
        } else {
            toast.success("Template deleted")
        }
    }

    return (
        <div className="flex gap-2 items-center w-full">
            <Select onValueChange={onSelectTemplate}>
                <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select feedback template..." />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                        <SelectLabel className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground mt-2">
                            <Quote className="w-3 h-3" /> My Templates
                        </SelectLabel>
                        {templates.length === 0 && (
                            <div className="p-2 text-sm text-muted-foreground italic px-8">No saved templates yet</div>
                        )}
                        <ScrollArea className="max-h-[200px]">
                            {templates.map((template) => (
                                <div key={template.id} className="relative flex items-center justify-between group">
                                    <SelectItem value={template.template_text} className="pr-12 cursor-pointer w-full">
                                        <span className="font-medium block truncate max-w-[200px]">{template.template_name}</span>
                                        <span className="text-xs text-muted-foreground truncate max-w-[200px] block opacity-70">
                                            {template.template_text.substring(0, 40)}...
                                        </span>
                                    </SelectItem>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6 absolute right-2 opacity-0 group-hover:opacity-100 transition-opacity z-50 text-muted-foreground hover:text-red-500"
                                        onClick={(e) => handleDeleteTemplate(e, template.id)}
                                    >
                                        <Trash2 className="w-3 h-3" />
                                    </Button>
                                </div>
                            ))}
                        </ScrollArea>
                    </SelectGroup>

                    <SelectGroup>
                        <SelectLabel className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground mt-4 border-t pt-2">
                            Platform Common
                        </SelectLabel>
                        {COMMON_TEMPLATES.map((t, i) => (
                            <SelectItem key={i} value={t.text}>
                                <span className="font-medium">{t.title}</span> - <span className="text-xs text-muted-foreground">{t.text.substring(0, 30)}...</span>
                            </SelectItem>
                        ))}
                    </SelectGroup>
                </SelectContent>
            </Select>

            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setIsCreateOpen(true)}
                    title="Save current feedback as template"
                    disabled={!currentFeedbackText.trim()}
                >
                    <Plus className="w-4 h-4" />
                </Button>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Save as Template</DialogTitle>
                        <DialogDescription>
                            Save your current feedback text as a reusable template for future use.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Feedback Text</Label>
                            <div className="p-3 bg-slate-50 rounded-md text-sm text-slate-700 italic border">
                                {currentFeedbackText || "No text entered..."}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Template Name</Label>
                            <Input
                                placeholder="e.g., Great Job on X"
                                value={newTemplateName}
                                onChange={(e) => setNewTemplateName(e.target.value)}
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                        <Button onClick={handleCreateTemplate} disabled={isLoading || !newTemplateName.trim()}>
                            {isLoading ? 'Saving...' : 'Save Template'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
