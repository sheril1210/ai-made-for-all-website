'use client'

import { useState } from 'react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { AlertTriangle, Send, X } from 'lucide-react'
import { toast } from 'sonner'
import { flagContentAction } from '@/app/actions/qa'

interface FlagModalProps {
    isOpen: boolean
    onClose: () => void
    flaggableType: 'question' | 'reply'
    flaggableId: string
    courseId: string
    onSuccess?: () => void
}

export function FlagModal({
    isOpen,
    onClose,
    flaggableType,
    flaggableId,
    courseId,
    onSuccess
}: FlagModalProps) {
    const [reason, setReason] = useState<string>('spam')
    const [details, setDetails] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleSubmit = async () => {
        setIsSubmitting(true)

        const formData = new FormData()
        formData.append('flaggableType', flaggableType)
        formData.append('flaggableId', flaggableId)

        // Story 7.6 workaround: If backend enum doesn't support 'off_topic', map to 'other'
        if (reason === 'off_topic') {
            formData.append('reason', 'other')
            const updatedDetails = details.trim()
                ? `Reason: Off-topic\n${details.trim()}`
                : `Reason: Off-topic`
            formData.append('details', updatedDetails)
        } else {
            formData.append('reason', reason)
            if (details.trim()) {
                formData.append('details', details.trim())
            }
        }

        formData.append('courseId', courseId)

        const result = await flagContentAction(formData)

        if (result.success) {
            toast.success(result.message || 'Report submitted successfully')
            if (onSuccess) onSuccess()
            onClose()
        } else {
            toast.error(result.error || 'Failed to submit report')
        }

        setIsSubmitting(false)
    }

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[500px] rounded-[2rem] border-none shadow-2xl p-0 overflow-hidden bg-white">
                <div className="bg-slate-900 p-8 text-white relative">
                    <DialogHeader>
                        <div className="flex items-center gap-4 mb-2">
                            <div className="bg-amber-500 p-2 rounded-xl">
                                <AlertTriangle size={24} className="text-slate-900" />
                            </div>
                            <DialogTitle className="text-2xl font-black uppercase tracking-tight">Report Content</DialogTitle>
                        </div>
                        <DialogDescription className="text-slate-400 font-medium">
                            Why are you reporting this {flaggableType}? Our moderators take reports seriously to keep the community safe.
                        </DialogDescription>
                    </DialogHeader>
                </div>

                <div className="p-8 space-y-8">
                    <div className="grid gap-4">
                        {[
                            { id: 'spam', label: 'Spam or advertising', icon: '📢' },
                            { id: 'inappropriate', label: 'Inappropriate language', icon: '🔞' },
                            { id: 'offensive', label: 'Offensive or harmful', icon: '⚠️' },
                            { id: 'off_topic', label: 'Off-topic', icon: '📎' },
                            { id: 'other', label: 'Other', icon: '❔' },
                        ].map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                className={`flex items-center space-x-4 p-4 rounded-2xl border-2 transition-all text-left w-full ${reason === item.id
                                    ? 'border-amber-500 bg-amber-50/50 shadow-md shadow-amber-100/20'
                                    : 'border-slate-50 hover:border-slate-100 hover:bg-slate-50/50'
                                    }`}
                                onClick={() => setReason(item.id)}
                            >
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${reason === item.id ? 'border-amber-500 bg-amber-500' : 'border-slate-200 bg-white'
                                    }`}>
                                    {reason === item.id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                                </div>
                                <div className="flex-1 font-black text-slate-700 flex items-center justify-between">
                                    <span>{item.label}</span>
                                    <span className="text-xl grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100 transition-all">{item.icon}</span>
                                </div>
                            </button>
                        ))}
                    </div>

                    {reason === 'other' && (
                        <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                            <Label htmlFor="details" className="font-black text-slate-900 uppercase tracking-widest text-[10px]">Please explain</Label>
                            <Textarea
                                id="details"
                                placeholder="Tell us more about the issue..."
                                className="min-h-[100px] rounded-2xl border-2 border-slate-100 focus:border-amber-200 focus:ring-amber-100/50 resize-none font-medium p-4"
                                value={details}
                                onChange={(e) => setDetails(e.target.value)}
                                maxLength={500}
                            />
                            <div className="flex justify-end">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{details.length} / 500</span>
                            </div>
                        </div>
                    )}
                </div>

                <DialogFooter className="p-8 pt-0 flex sm:justify-between gap-4">
                    <Button
                        variant="ghost"
                        onClick={onClose}
                        className="h-14 px-8 rounded-2xl font-black text-slate-400 hover:text-slate-900 transition-all"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={isSubmitting || (reason === 'other' && !details.trim())}
                        className="h-14 px-10 rounded-2xl bg-slate-900 hover:bg-amber-500 text-white font-black transition-all shadow-xl shadow-slate-200 hover:shadow-amber-100 gap-3 group"
                    >
                        {isSubmitting ? (
                            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        ) : (
                            <>
                                <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                Submit Report
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
