'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { createClient } from '@/lib/supabase/client'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { Plus } from 'lucide-react'
import { postQuestion } from '@/app/actions/qa'

const formSchema = z.object({
    title: z.string().min(5, "Title must be at least 5 characters").max(200, "Title must be less than 200 characters"),
    body: z.string().min(10, "Please provide more detail (at least 10 characters)").max(2000, "Body must be less than 2000 characters"),
    moduleId: z.string().optional(),
})

interface AskQuestionModalProps {
    courseId: string
    onSuccess?: () => void
}

interface Module {
    id: string
    title: string
}

export function AskQuestionModal({ courseId, onSuccess }: AskQuestionModalProps) {
    const [open, setOpen] = useState(false)
    const [modules, setModules] = useState<Module[]>([])
    const [loadingModules, setLoadingModules] = useState(false)
    const [isPending, setIsPending] = useState(false)
    const supabase = createClient()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: "",
            body: "",
            moduleId: undefined,
        },
    })

    const titleValue = form.watch('title') || ''
    const bodyValue = form.watch('body') || ''

    useEffect(() => {
        if (open && courseId) {
            const fetchModules = async () => {
                setLoadingModules(true)
                const { data } = await supabase
                    .from('modules')
                    .select('id, title')
                    .eq('course_id', courseId)
                    .order('created_at', { ascending: true }) // Assuming order

                if (data) {
                    setModules(data)
                }
                setLoadingModules(false)
            }
            fetchModules()
        }
    }, [open, courseId, supabase])

    async function onSubmit(values: z.infer<typeof formSchema>) {
        setIsPending(true)
        try {
            const formData = new FormData()
            formData.append('courseId', courseId)
            formData.append('title', values.title)
            formData.append('body', values.body)
            if (values.moduleId) {
                formData.append('moduleId', values.moduleId)
            }

            // Call Server Action
            // We pass an empty object as initial state since we don't use useFormState here for simplicity with RHF
            const result = await postQuestion({ message: '', errors: {} }, formData)

            if (result.errors) {
                // Map server validation errors to form
                if (result.errors.title) {
                    form.setError('title', { message: result.errors.title[0] })
                }
                if (result.errors.body) {
                    form.setError('body', { message: result.errors.body[0] })
                }
                if (result.errors.form) {
                    toast.error(result.errors.form[0])
                } else {
                    toast.error(result.message || "Failed to submit question")
                }
                return
            }

            if (result.success) {
                toast.success(result.message)
                setOpen(false)
                form.reset()
                onSuccess?.()
            }
        } catch (error) {
            console.error(error)
            toast.error("An unexpected error occurred")
        } finally {
            setIsPending(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="gap-2 rounded-xl bg-indigo-600 font-bold hover:bg-indigo-700 text-white">
                    <Plus className="h-4 w-4" />
                    Ask Question
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] rounded-[2rem] bg-white p-6">
                <DialogHeader className="mb-4">
                    <DialogTitle className="text-xl font-bold">Ask a Question</DialogTitle>
                    <DialogDescription>
                        Post a question to the course community. All questions are moderated before appearing.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="font-bold text-slate-700">Title <span className="text-red-500">*</span></FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="What's your question about?"
                                            className="rounded-xl border-slate-200"
                                            {...field}
                                        />
                                    </FormControl>
                                    <div className={`text-right text-xs ${titleValue.length > 200 ? 'text-red-500' : 'text-slate-400'}`}>
                                        {titleValue.length} / 200 characters
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="body"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="font-bold text-slate-700">Description <span className="text-red-500">*</span></FormLabel>
                                    <FormControl>
                                        <Textarea
                                            placeholder="Provide details to help others understand your question..."
                                            className="min-h-[150px] rounded-xl border-slate-200 resize-none"
                                            {...field}
                                        />
                                    </FormControl>
                                    <div className={`text-right text-xs ${bodyValue.length > 2000 ? 'text-red-500' : 'text-slate-400'}`}>
                                        {bodyValue.length} / 2000 characters
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="moduleId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="font-bold text-slate-700">Related Module (Optional)</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger className="rounded-xl border-slate-200">
                                                <SelectValue placeholder="Select a module" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent className="max-h-[200px]">
                                            {loadingModules ? (
                                                <div className="p-2 text-sm text-center text-slate-500">Loading modules...</div>
                                            ) : modules.length > 0 ? (
                                                modules.map((module) => (
                                                    <SelectItem key={module.id} value={module.id}>
                                                        {module.title}
                                                    </SelectItem>
                                                ))
                                            ) : (
                                                <div className="p-2 text-sm text-center text-slate-500">No modules found</div>
                                            )}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter className="gap-2 sm:gap-0">
                            <Button
                                type="button"
                                variant="outline"
                                className="rounded-xl font-bold"
                                onClick={() => setOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isPending}
                                className="rounded-xl bg-indigo-600 font-bold hover:bg-indigo-700 text-white"
                            >
                                {isPending ? "Posting..." : "Post Question"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
