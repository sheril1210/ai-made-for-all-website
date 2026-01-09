'use client'

import { useState } from 'react'
import { Assessment } from '@/types/assessment'
import { startAssessmentAction } from '@/lib/actions/assessment'
import { useRouter } from 'next/navigation'
import { Clock, HelpCircle, Trophy, Play, CheckCircle } from 'lucide-react'
import { toast } from 'sonner' // Ensure sonner is installed/used

interface AssessmentStartViewProps {
    courseId: string
    courseSlug: string
    assessment: Assessment
    questionsCount: number
}

export function AssessmentStartView({
    courseId,
    courseSlug,
    assessment,
    questionsCount,
}: AssessmentStartViewProps) {
    const router = useRouter()
    const [isStarting, setIsStarting] = useState(false)

    const handleStart = async () => {
        setIsStarting(true)
        try {
            const result = await startAssessmentAction(courseId, assessment.id)

            if (result.success && result.attemptId) {
                // Redirect to the attempt page
                router.push(`/courses/${courseSlug}/assessments/${assessment.id}/attempt/${result.attemptId}`)
            } else {
                throw new Error(result.error || 'Failed to start assessment')
            }
        } catch (error) {
            console.error('Detailed error:', error)
            toast.error('Failed to start assessment. Please try again.')
            setIsStarting(false)
        }
    }

    return (
        <div className="max-w-3xl mx-auto px-4 py-8 md:py-12">
            <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
                {/* Header */}
                <div className="bg-slate-900 text-white p-8 md:p-10 relative overflow-hidden">
                    {/* Decorative circles */}
                    <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
                    <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

                    <h1 className="text-3xl md:text-4xl font-bold mb-4 relative z-10">{assessment.title}</h1>
                    <p className="text-slate-300 text-lg relative z-10 max-w-2xl leading-relaxed">
                        {assessment.description || 'Complete this assessment to test your knowledge.'}
                    </p>
                </div>

                {/* Content */}
                <div className="p-8 md:p-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                        <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                            <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
                                <Clock className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-900">Time Limit</h3>
                                <p className="text-slate-600">
                                    {assessment.time_limit_minutes
                                        ? `${assessment.time_limit_minutes} minutes`
                                        : 'No time limit'
                                    }
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                            <div className="p-3 bg-purple-100 rounded-lg text-purple-600">
                                <HelpCircle className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-900">Questions</h3>
                                <p className="text-slate-600">{questionsCount} Questions</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                            <div className="p-3 bg-amber-100 rounded-lg text-amber-600">
                                <Trophy className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-900">Passing Score</h3>
                                <p className="text-slate-600">{assessment.passing_score}% required to pass</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                            <div className="p-3 bg-green-100 rounded-lg text-green-600">
                                <CheckCircle className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-900">Attempts</h3>
                                <p className="text-slate-600">
                                    {assessment.max_attempts
                                        ? `${assessment.max_attempts} attempts allowed`
                                        : 'Unlimited attempts'
                                    }
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                            <h3 className="font-semibold text-yellow-800 mb-2 flex items-center gap-2">
                                Instructions
                            </h3>
                            <ul className="list-disc list-inside space-y-2 text-yellow-700 text-sm">
                                <li>Answer all questions to the best of your ability.</li>
                                <li>You can navigate between questions freely using Previous/Next buttons.</li>
                                <li>Your answers are saved automatically as you select them.</li>
                                <li>Click "Submit Assessment" on the last question when you are finished.</li>
                                {assessment.time_limit_minutes && (
                                    <li>The assessment will auto-submit when the timer expires.</li>
                                )}
                            </ul>
                        </div>

                        <button
                            onClick={handleStart}
                            disabled={isStarting}
                            className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 active:translate-y-0 disabled:opacity-70 disabled:hover:translate-y-0 disabled:shadow-none flex items-center justify-center gap-3"
                        >
                            {isStarting ? (
                                <>
                                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Starting Assessment...
                                </>
                            ) : (
                                <>
                                    Start Assessment <Play className="w-5 h-5 fill-current" />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
