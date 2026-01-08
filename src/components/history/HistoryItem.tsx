import { LearningActivity } from '@/types/module'
import { Card } from '@/components/ui/card'
import { BookOpen, CheckCircle2, GraduationCap, Award } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { cn } from '@/lib/utils'

interface HistoryItemProps {
    activity: LearningActivity
}

export function HistoryItem({ activity }: HistoryItemProps) {
    const getIcon = () => {
        switch (activity.type) {
            case 'course_enrolled':
                return <BookOpen className="h-5 w-5 text-blue-500" />
            case 'module_completed':
                return <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            case 'course_completed':
                return <GraduationCap className="h-5 w-5 text-indigo-500" />
            case 'certificate_earned':
                return <Award className="h-5 w-5 text-amber-500" />
        }
    }

    const getTitle = () => {
        switch (activity.type) {
            case 'course_enrolled':
                return `Enrolled in ${activity.course_name}`
            case 'module_completed':
                return `Completed ${activity.module_name}`
            case 'course_completed':
                return `Completed Course: ${activity.course_name}`
            case 'certificate_earned':
                return `Earned Certificate: ${activity.course_name}`
        }
    }

    const getDescription = () => {
        if (activity.type === 'module_completed') {
            return activity.course_name
        }
        return null
    }

    return (
        <Card className="p-4 flex items-start gap-4 hover:bg-slate-50 transition-colors">
            <div className={cn(
                "p-2 rounded-full mt-1",
                activity.type === 'course_enrolled' && "bg-blue-100",
                activity.type === 'module_completed' && "bg-emerald-100",
                activity.type === 'course_completed' && "bg-indigo-100",
                activity.type === 'certificate_earned' && "bg-amber-100",
            )}>
                {getIcon()}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                    <h4 className="font-semibold text-slate-900 truncate pr-2">{getTitle()}</h4>
                    <span className="text-xs text-slate-400 whitespace-nowrap">
                        {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                    </span>
                </div>
                {getDescription() && (
                    <p className="text-sm text-slate-600 mt-0.5">{getDescription()}</p>
                )}
                {activity.duration_seconds && activity.duration_seconds > 0 && (
                    <p className="text-xs text-slate-400 mt-2">
                        Time spent: {Math.round(activity.duration_seconds / 60)}m
                    </p>
                )}
            </div>
        </Card>
    )
}
