'use client'

import { Question, QuestionType } from '@/types/assessment'
import { Check, CloudUpload, Type, Loader2, X, FileText, Trash2 } from 'lucide-react'
import { useState, useRef, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface QuestionCardProps {
    question: Question
    questionIndex: number
    totalQuestions: number
    selectedAnswer: any
    onAnswerChange: (answer: any) => void
    isSaving: boolean
    lastSavedAt: Date | null
    disabled?: boolean
    attemptId: string
    userId: string
}

export function QuestionCard({
    question,
    questionIndex,
    totalQuestions,
    selectedAnswer,
    onAnswerChange,
    isSaving,
    lastSavedAt,
    disabled = false,
    attemptId,
    userId,
}: QuestionCardProps) {
    const metadata = question.question_metadata || {}
    const options = metadata.options || []

    // File Upload State
    const [isDragging, setIsDragging] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const [uploadProgress, setUploadProgress] = useState(0)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Helper to get existing file info from answer
    const existingFileUrl = selectedAnswer?.fileUrl || selectedAnswer?.answer_file_url
    // We might store filename in metadata for better UI, or extract from URL
    const existingFileName = selectedAnswer?.fileName || (existingFileUrl ? existingFileUrl.split('/').pop() : null)

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            await uploadFile(e.target.files[0])
        }
    }

    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (!disabled) setIsDragging(true)
    }

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(false)
    }

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
    }

    const handleDrop = async (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(false)

        if (disabled) return

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            await uploadFile(e.dataTransfer.files[0])
        }
    }

    const validateFile = (file: File) => {
        // limit to 10MB
        if (file.size > 10 * 1024 * 1024) {
            toast.error('File too large. Max size is 10MB.')
            return false
        }

        // Get allowed types from metadata or default
        const allowedTypes = (metadata.allowed_types as string[]) || [
            'application/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
            'image/jpeg',
            'image/png'
        ]

        // Map common extensions to mime types for easier configuration if needed, 
        // but normally we expect mime types in metadata.
        // If user puts 'pdf' in metadata, we might want to handle that mapping. 
        // For now, assuming metadata contains MIME types or we check against a loose list if strictly extensions.
        // Let's being robust: check mime type OR extension if it matches.

        const fileType = file.type
        const fileExtension = file.name.split('.').pop()?.toLowerCase()

        const isAllowed = allowedTypes.some(type => {
            if (type.includes('/')) return type === fileType
            return type.toLowerCase() === fileExtension
        })

        if (!isAllowed) {
            toast.error(`Invalid file type. Allowed: ${allowedTypes.map(t => t.split('/')[1] || t).join(', ')}`)
            return false
        }

        return true
    }

    const uploadFile = async (file: File) => {
        if (!validateFile(file)) return

        setIsUploading(true)
        setUploadProgress(0)

        // Simulate progress since supabase-js generic upload doesn't expose progress event in v2 standard client easily
        const progressInterval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 90) return prev
                return prev + 10
            })
        }, 200)

        try {
            const supabase = createClient()
            const fileExt = file.name.split('.').pop()
            const fileName = `${file.name.replace(`.${fileExt}`, '')}-${Date.now()}.${fileExt}`
            // Path: {user_id}/{attempt_id}/{question_id}/{filename}
            const filePath = `${userId}/${attemptId}/${question.id}/${fileName}`

            console.log('Starting upload:', { filePath, fileSize: file.size, fileType: file.type, userId, attemptId });

            const { data, error } = await supabase.storage
                .from('assessment-submissions')
                .upload(filePath, file, {
                    cacheControl: '3600',
                    upsert: false
                })

            console.log('Upload result:', { data, error });

            if (data?.path) {
                // Verify by listing
                const folderPath = `${userId}/${attemptId}/${question.id}`
                const { data: listData, error: listError } = await supabase.storage
                    .from('assessment-submissions')
                    .list(folderPath)

                console.log('Verification list:', { folderPath, filesFound: listData, listError });
            }

            clearInterval(progressInterval)
            setUploadProgress(100)

            if (error) throw error

            const { data: { publicUrl } } = supabase.storage
                .from('assessment-submissions')
                .getPublicUrl(filePath)

            onAnswerChange({
                fileUrl: filePath, // Store the Storage Path
                fileName: file.name,
                forceSave: true
            })

            toast.success('File uploaded successfully')

        } catch (error: any) {
            clearInterval(progressInterval)
            setUploadProgress(0)
            console.error('Upload failed:', error)

            if (error.message?.includes('Bucket not found') || error.message?.includes('The resource was not found')) {
                toast.error('System Error: Storage bucket not configured. Please contact support.')
            } else {
                toast.error(error.message || 'Upload failed')
            }
        } finally {
            setTimeout(() => {
                setIsUploading(false)
            }, 500) // Small delay to show 100%
        }
    }

    const removeFile = async () => {
        if (disabled) return
        // Ideally we delete from storage too to save space, but maybe keep for history?
        // Requirement: "Old file is deleted from storage" when replaced.
        // Explicit removal:
        if (existingFileUrl) {
            try {
                const supabase = createClient()
                await supabase.storage
                    .from('assessment-submissions')
                    .remove([existingFileUrl])
            } catch (e) {
                console.error('Error removing file', e)
            }
        }

        onAnswerChange({
            fileUrl: null,
            fileName: null,
            forceSave: true
        })
    }

    const renderInput = () => {
        switch (question.question_type) {
            case 'mcq':
                return (
                    <div className="space-y-4 mt-6">
                        {options.map((option: string, idx: number) => {
                            const optionLabel = String.fromCharCode(65 + idx)
                            const isSelected = selectedAnswer?.selectedOption === optionLabel || selectedAnswer?.selectedOption === option

                            // STORY 5.8: Check if this was the wrong answer from previous attempt
                            const isPreviousWrong = metadata.previousWrongOption === optionLabel || metadata.previousWrongOption === option

                            return (
                                <label
                                    key={idx}
                                    className={`relative flex items-center p-5 border rounded-2xl cursor-pointer transition-all duration-300 group
                                    ${isSelected
                                            ? 'border-purple-600 bg-purple-50/50 shadow-md shadow-purple-100 ring-1 ring-purple-600'
                                            : isPreviousWrong
                                                ? 'border-slate-200 bg-slate-100/50' // Distinct style for previous wrong
                                                : disabled ? 'border-slate-100 bg-slate-50 cursor-not-allowed opacity-60' : 'border-slate-200 hover:border-purple-300 hover:bg-slate-50 hover:shadow-sm'
                                        }`}
                                >
                                    <input
                                        type="radio"
                                        name={`question-${question.id}`}
                                        className="sr-only"
                                        checked={isSelected}
                                        onChange={() => !disabled && onAnswerChange({ selectedOption: optionLabel })}
                                        disabled={disabled}
                                    />
                                    <div className={`
                                        w-8 h-8 rounded-xl border flex items-center justify-center mr-5 transition-all duration-300
                                        ${isSelected
                                            ? 'border-purple-600 bg-purple-600 text-white shadow-sm scale-110'
                                            : isPreviousWrong
                                                ? 'border-slate-300 text-slate-400 bg-slate-200'
                                                : 'border-slate-300 text-slate-500 bg-white group-hover:border-purple-400 group-hover:text-purple-600 group-hover:scale-105'
                                        }
                                    `}>
                                        {isPreviousWrong ? <X className="w-4 h-4" /> : <span className="font-bold text-sm">{optionLabel}</span>}
                                    </div>
                                    <div className="flex-1">
                                        <span className={`text-lg transition-colors duration-300 
                                            ${isSelected ? 'text-purple-900 font-medium' : 'text-slate-700 group-hover:text-slate-900'}
                                            ${isPreviousWrong ? 'text-slate-500 line-through decoration-slate-400 decoration-2' : ''}
                                        `}>
                                            {option}
                                        </span>
                                    </div>
                                    <div className={`absolute right-4 top-1/2 -translate-y-1/2 text-purple-600 transition-all duration-300 opacity-0 scale-50 ${isSelected ? 'opacity-100 scale-110' : ''}`}>
                                        <Check className="w-6 h-6" />
                                    </div>

                                    {/* Tooltip/Indicator for previous wrong */}
                                    {isPreviousWrong && !isSelected && (
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold uppercase tracking-wider bg-slate-200 px-2 py-1 rounded hidden md:block">
                                            Previous Error
                                        </div>
                                    )}
                                </label>
                            )
                        })}
                    </div>
                )

            case 'short_answer':
                return (
                    <div className="mt-4">
                        <div className="flex items-center gap-2 text-slate-500 mb-3 text-sm font-medium">
                            <Type className="w-4 h-4" /> Short Answer
                        </div>
                        <div className="relative">
                            <textarea
                                className="w-full p-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none min-h-[200px] resize-y text-slate-700 leading-relaxed shadow-sm transition-shadow disabled:opacity-60 disabled:bg-slate-50"
                                placeholder="Type your answer here..."
                                value={selectedAnswer?.text || ''}
                                onChange={(e) => onAnswerChange({ text: e.target.value })}
                                disabled={disabled}
                                spellCheck={false}
                            />
                        </div>
                        <div className="flex items-center justify-between mt-3 px-1">
                            <div className="text-sm text-slate-500 font-medium">
                                {(selectedAnswer?.text || '').length} characters
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="text-sm">
                                    {isSaving ? (
                                        <span className="text-slate-400 flex items-center gap-1.5 animate-pulse">
                                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full" /> Saving...
                                        </span>
                                    ) : lastSavedAt ? (
                                        <span className="text-xs text-slate-400 flex items-center gap-1.5 transition-all duration-500">
                                            <Check className="w-3.5 h-3.5 text-green-500" /> Saved {Math.floor((new Date().getTime() - new Date(lastSavedAt).getTime()) / 1000)}s ago
                                        </span>
                                    ) : null}
                                </div>
                                <button
                                    onClick={() => onAnswerChange({ text: selectedAnswer?.text || '', forceSave: true })}
                                    disabled={disabled || isSaving || !selectedAnswer?.text}
                                    className="text-sm font-medium text-purple-600 hover:text-purple-700 disabled:opacity-50 disabled:cursor-not-allowed px-3 py-1.5 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
                                >
                                    Save Draft
                                </button>
                            </div>
                        </div>
                    </div>
                )

            case 'file_upload':
                return (
                    <div className="mt-6 space-y-4">
                        {existingFileUrl ? (
                            <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors group">
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                                        <FileText className="w-5 h-5 text-purple-600" />
                                    </div>
                                    <div className="flex flex-col min-w-0">
                                        <span className="text-sm font-medium text-slate-900 truncate max-w-[200px] md:max-w-xs">
                                            {existingFileName || 'Uploaded File'}
                                        </span>
                                        <span className="text-xs text-slate-500">
                                            Uploaded successfully
                                        </span>
                                    </div>
                                </div>

                                {!disabled && (
                                    <button
                                        onClick={removeFile}
                                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                        title="Remove file"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div
                                onClick={() => !disabled && fileInputRef.current?.click()}
                                onDragEnter={handleDragEnter}
                                onDragLeave={handleDragLeave}
                                onDragOver={handleDragOver}
                                onDrop={handleDrop}
                                className={`
                                    relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300
                                    ${disabled
                                        ? 'border-slate-200 bg-slate-50 cursor-not-allowed opacity-60'
                                        : isDragging
                                            ? 'border-purple-500 bg-purple-50 scale-[1.01]'
                                            : 'border-slate-300 hover:border-purple-400 hover:bg-slate-50 cursor-pointer'
                                    }
                                `}
                            >
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    className="hidden"
                                    onChange={handleFileSelect}
                                    accept=".pdf,.docx,.jpg,.jpeg,.png"
                                    disabled={disabled || isUploading}
                                />

                                {isUploading ? (
                                    <div className="py-2 w-full max-w-xs mx-auto">
                                        <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                                            <span>{uploadProgress >= 90 ? 'Finalizing...' : 'Uploading...'}</span>
                                            <span>{uploadProgress}%</span>
                                        </div>
                                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-purple-600 rounded-full transition-all duration-300 ease-out"
                                                style={{ width: `${uploadProgress}%` }}
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className={`mx-auto w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3 transition-colors ${isDragging ? 'bg-purple-100 text-purple-600' : 'text-slate-400'}`}>
                                            <CloudUpload className="w-6 h-6" />
                                        </div>
                                        <h3 className="text-slate-900 font-medium mb-1">
                                            {isDragging ? 'Drop file here' : 'Click to upload or drag and drop'}
                                        </h3>
                                        <div className="text-sm text-slate-500 mt-2 flex flex-col gap-1 items-center">
                                            <p className="font-medium">
                                                Accepted: {
                                                    (metadata.allowed_types as string[])?.map(t => {
                                                        if (t.includes('wordprocessingml') || t.includes('docx')) return 'DOCX';
                                                        if (t.includes('pdf')) return 'PDF';
                                                        if (t.includes('jpeg')) return 'JPG';
                                                        if (t.includes('png')) return 'PNG';
                                                        return t.split('/')[1].toUpperCase();
                                                    }).join(', ') || 'PDF, DOCX, JPG, PNG'
                                                }
                                            </p>
                                            <div className="flex gap-3 text-xs font-medium bg-slate-100 px-3 py-1 rounded-full text-slate-600">
                                                <span>Max Size: 10MB</span>
                                                <span className="text-slate-300">•</span>
                                                <span>Manual Evaluation</span>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}

                        <div className="flex justify-end">
                            <div className="text-sm">
                                {isSaving || isUploading ? (
                                    <span className="text-slate-400 flex items-center gap-1.5 animate-pulse">
                                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full" /> {isUploading ? 'Uploading...' : 'Saving...'}
                                    </span>
                                ) : lastSavedAt ? (
                                    <span className="text-xs text-slate-400 flex items-center gap-1.5 transition-all duration-500">
                                        <Check className="w-3.5 h-3.5 text-green-500" /> Saved {Math.floor((new Date().getTime() - new Date(lastSavedAt).getTime()) / 1000)}s ago
                                    </span>
                                ) : null}
                            </div>
                        </div>
                    </div>
                )

            default:
                return <div className="text-red-500">Unknown question type</div>
        }
    }

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                <span className="font-semibold text-slate-700">
                    Question {questionIndex + 1}
                    <span className="text-slate-400 font-normal ml-1">of {totalQuestions}</span>
                </span>
                <span className="text-xs font-medium px-2.5 py-1 bg-slate-200 text-slate-600 rounded-full">
                    {question.points} Point{question.points !== 1 ? 's' : ''}
                </span>
            </div>

            <div className="p-6 md:p-8">
                {/* STORY 5.8: Display Hint if available */}
                {metadata.hint && (
                    <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-start gap-3 text-blue-800 animate-in fade-in slide-in-from-top-2">
                        <div className="bg-blue-100 p-1.5 rounded-lg flex-shrink-0">
                            <span className="text-xl">💡</span>
                        </div>
                        <div>
                            <span className="block font-bold text-sm uppercase tracking-wide opacity-80 mb-1">Hint from previous attempt</span>
                            <p className="text-sm md:text-base font-medium leading-relaxed">
                                {metadata.hint}
                            </p>
                        </div>
                    </div>
                )}

                <h2 className="text-xl md:text-2xl font-medium text-slate-900 mb-6 leading-relaxed">
                    {question.question_text}
                </h2>
                {renderInput()}
            </div>
        </div>
    )
}
