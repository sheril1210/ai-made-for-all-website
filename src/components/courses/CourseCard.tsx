'use client'

import Link from 'next/link'
import { ResponsiveImage } from '@/components/ui/ResponsiveImage'

import { CourseWithDetails } from '@/types/course'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Users, Lock, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { useState } from 'react'
import { manualTriggerCertificateAction } from '@/lib/actions/certificates'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { Loader2, Award } from 'lucide-react'

interface CourseCardProps {
    course: CourseWithDetails
    isEnrolled?: boolean
    isAuthenticated?: boolean
    isLocked?: boolean
    isCompleted?: boolean
    requirements?: {
        required_courses: number
        required_assessments: number
    }
    hasCertificate?: boolean
    assessmentsPassed?: boolean
}

export function CourseCard({ course, isEnrolled, isAuthenticated, isLocked, isCompleted, requirements, hasCertificate, assessmentsPassed }: CourseCardProps) {
    const router = useRouter()
    const [isGenerating, setIsGenerating] = useState(false)

    const handleGenerateCertificate = async (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setIsGenerating(true)

        try {
            const result = await manualTriggerCertificateAction(course.id)
            if (result.success) {
                toast.success(`Success! Certificate for ${course.title} generated.`)
                router.push('/my-learning/certificates')
            } else if (result.assessmentsPending) {
                toast.error(result.error || 'Please pass all assessments first.')
            } else {
                toast.error(result.error || 'Failed to generate certificate.')
            }
        } catch (error) {
            toast.error('An error occurred while generating your certificate.')
        } finally {
            setIsGenerating(false)
        }
    }
    const dreyfusColors = {
        beginner: 'bg-blue-100 text-blue-800',
        intermediate: 'bg-indigo-100 text-indigo-800',
        competent: 'bg-purple-100 text-purple-800',
        proficient: 'bg-pink-100 text-pink-800',
        expert: 'bg-red-100 text-red-800',
    }

    const stageHierarchy: Record<string, string> = {
        beginner: '',
        intermediate: 'beginner',
        competent: 'intermediate',
        proficient: 'competent',
        expert: 'proficient',
    }

    const prevStage = stageHierarchy[course.dreyfus_stage] || ''
    const requiredBadgeText = isLocked ? `${course.dreyfus_stage.charAt(0).toUpperCase() + course.dreyfus_stage.slice(1)} Required` : ''

    const cardContent = (
        <Card className={cn(
            "flex h-full flex-col overflow-hidden transition-all duration-300",
            isLocked ? "opacity-75 grayscale-[0.5]" : "hover:shadow-xl hover:-translate-y-1 focus-within:ring-2 focus-within:ring-indigo-500"
        )}>
            <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                {course.thumbnail_url ? (
                    <ResponsiveImage
                        src={course.thumbnail_url}
                        alt={course.title}
                        fill
                        className={cn(
                            "object-cover transition-transform duration-500",
                            !isLocked && "group-hover:scale-110"
                        )}
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        priority={false}
                    />

                ) : (
                    <div className="flex h-full items-center justify-center bg-slate-50 text-slate-300">
                        <span className="text-xs font-black uppercase tracking-widest">No Preview</span>
                    </div>
                )}
                {isLocked && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px]">
                        <div className="flex flex-col items-center gap-4 animate-in zoom-in duration-300">
                            <div className="bg-white/90 p-4 rounded-2xl shadow-2xl">
                                <Lock size={32} className="text-slate-900" />
                            </div>
                            <Badge className="bg-red-600 text-white border-0 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg">
                                <Lock size={12} />
                                {requiredBadgeText}
                            </Badge>
                        </div>
                    </div>
                )}
                <div className="absolute top-4 left-4 flex gap-2">
                    <Badge
                        variant="secondary"
                        className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm backdrop-blur-md border-0",
                            dreyfusColors[course.dreyfus_stage as keyof typeof dreyfusColors] || 'bg-slate-100 text-slate-600'
                        )}
                    >
                        {course.dreyfus_stage}
                    </Badge>
                </div>
            </div>

            <CardHeader className="p-6 pb-2">
                <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-500">
                        <Users size={14} className="text-indigo-400" />
                        <span>{course.enrollment_count.toLocaleString()} enrolled</span>
                    </div>
                    {isLocked && (
                        <Dialog>
                            <DialogTrigger asChild>
                                <button className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-indigo-700 hover:text-indigo-800 transition-colors bg-indigo-50 px-2 py-1 rounded-md">
                                    <Info size={12} />
                                    View Requirements
                                </button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-md rounded-3xl border-0 shadow-2xl">
                                <DialogHeader className="pt-6">
                                    <DialogTitle className="text-2xl font-black tracking-tight text-slate-900">
                                        Unlock {course.title}
                                    </DialogTitle>
                                    <DialogDescription className="text-slate-500 font-medium text-lg pt-2">
                                        To progress to the <span className="text-indigo-600 font-bold uppercase tracking-wide">{course.dreyfus_stage}</span> stage, you must meet the following criteria:
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 mt-4 space-y-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-indigo-600">
                                            <Info size={20} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">Stage Progression</p>
                                            <p className="text-xs text-slate-500">Complete {requirements?.required_courses || 0} {prevStage} courses and pass {requirements?.required_assessments || 0} assessments.</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="py-4 text-center">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Keep Learning to Unlock!</p>
                                </div>
                            </DialogContent>
                        </Dialog>
                    )}
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 line-clamp-2 leading-tight group-hover:text-indigo-600 transition-colors">
                    {course.title}
                </h3>
            </CardHeader>


            <CardContent className="flex-1 p-6 pt-2">
                <p className="line-clamp-2 text-sm text-slate-500 font-medium leading-relaxed mb-6">
                    {course.short_description || 'Master advanced AI concepts with this comprehensive, industry-leading course.'}
                </p>
                <div className="flex flex-wrap gap-2">
                    {course.age_group?.map((group) => (
                        <Badge
                            key={group}
                            variant="outline"
                            className="bg-white text-[9px] font-black uppercase tracking-wider border-slate-200 text-slate-500 px-2.5 py-1 rounded-lg"
                        >
                            {group}
                        </Badge>
                    ))}
                </div>
            </CardContent>

            <CardFooter className="p-6 pt-0">
                <div className="flex gap-2 w-full">
                    <Button
                        asChild
                        disabled={isLocked}
                        className={cn(
                            "flex-1 h-12 font-black uppercase tracking-widest rounded-xl transition-all shadow-lg",
                            isLocked
                                ? "bg-slate-200 text-slate-600 shadow-none cursor-not-allowed"
                                : isCompleted
                                    ? "bg-slate-100 hover:bg-slate-200 text-slate-600 shadow-none border border-slate-200"
                                    : isEnrolled
                                        ? "bg-green-600 hover:bg-green-500 text-white shadow-green-100 hover:shadow-green-200"
                                        : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-100 hover:shadow-indigo-200"
                        )}
                    >
                        {isLocked ? (
                            <span>Locked</span>
                        ) : (
                            <Link href={isEnrolled ? `/courses/${course.slug}/learn` : `/courses/${course.slug}`}>
                                {isCompleted ? 'Review' : isEnrolled ? 'Continue' : 'Details'}
                            </Link>
                        )}
                    </Button>

                    {isCompleted && (
                        hasCertificate ? (
                            <Button
                                asChild
                                className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-emerald-100 hover:shadow-emerald-200"
                            >
                                <Link href="/my-learning/certificates">
                                    Certificate
                                </Link>
                            </Button>
                        ) : (isCompleted && assessmentsPassed) ? (
                            <Button
                                className="flex-1 h-12 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-indigo-100 hover:shadow-indigo-200"
                                onClick={handleGenerateCertificate}
                                disabled={isGenerating}
                            >
                                {isGenerating ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <>
                                        <Award className="mr-2 h-5 w-5" strokeWidth={3} fill="currentColor" />
                                        Get Certificate
                                    </>
                                )}
                            </Button>
                        ) : isCompleted ? (
                            <Button
                                disabled
                                className="flex-1 h-12 bg-slate-100 text-slate-400 font-black uppercase tracking-widest rounded-xl cursor-not-allowed border border-slate-200"
                                title="Please pass all assessments to earn your certificate"
                            >
                                <Award className="mr-2 h-5 w-5 opacity-80" strokeWidth={3} fill="currentColor" />
                                Assessment Pending
                            </Button>
                        ) : null
                    )}
                </div>
            </CardFooter>
        </Card>
    )

    if (isLocked) {
        return <div className="h-full cursor-not-allowed">{cardContent}</div>
    }

    return (
        <Link href={`/courses/${course.slug}`} className="block h-full group">
            {cardContent}
        </Link>
    )
}

