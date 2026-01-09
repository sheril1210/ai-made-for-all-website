'use client'

import { AlertTriangle, X } from 'lucide-react'

interface SubmitConfirmationModalProps {
    isOpen: boolean
    onClose: () => void
    onConfirm: () => void
    answeredCount: number
    totalCount: number
    isSubmitting: boolean
}

export function SubmitConfirmationModal({
    isOpen,
    onClose,
    onConfirm,
    answeredCount,
    totalCount,
    isSubmitting,
}: SubmitConfirmationModalProps) {
    if (!isOpen) return null

    const unansweredCount = totalCount - answeredCount
    const hasUnanswered = unansweredCount > 0

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-amber-500" />
                        Confirm Submission
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-500 transition-colors"
                        disabled={isSubmitting}
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    <p className="text-slate-600">
                        Are you sure you want to submit your assessment?
                        <br />
                        You cannot change your answers after submission.
                    </p>

                    <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm text-slate-500">Answered Questions</span>
                            <span className="font-medium text-slate-700">{answeredCount} of {totalCount}</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                            <div
                                className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${(answeredCount / totalCount) * 100}%` }}
                            />
                        </div>
                        {hasUnanswered && (
                            <p className="text-sm text-amber-600 mt-2 font-medium">
                                ⚠️ You have {unansweredCount} unanswered question{unansweredCount !== 1 ? 's' : ''}.
                            </p>
                        )}
                    </div>
                </div>

                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end space-x-3">
                    <button
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={isSubmitting}
                        className="px-4 py-2 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-lg shadow-sm hover:shadow transition-all disabled:opacity-70 flex items-center gap-2"
                    >
                        {isSubmitting ? (
                            <>
                                <span className="animate-spin text-white">⏳</span> Submitting...
                            </>
                        ) : (
                            'Yes, Submit Assessment'
                        )}
                    </button>
                </div>
            </div>
        </div>
    )
}
