import { HistoryEvent } from '@/lib/db/history'
import { formatDistanceToNow, format } from 'date-fns'
import { CheckCircle2, Award, BookOpen, Clock, ArrowUpRight, Star } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface TimelineItemProps {
    event: HistoryEvent
}

export function TimelineItem({ event }: TimelineItemProps) {
    const getIcon = () => {
        switch (event.type) {
            case 'course_enrolled':
                return <BookOpen className="h-4 w-4 text-white" />
            case 'module_completed':
                return <CheckCircle2 className="h-4 w-4 text-white" /> // White icon on colored bg
            case 'course_completed':
                return <Award className="h-4 w-4 text-white" />
            case 'certificate_earned':
                return <Award className="h-4 w-4 text-white" />
            case 'stage_advancement':
                return <Star className="h-4 w-4 text-white" />
            default:
                return <Clock className="h-4 w-4 text-white" />
        }
    }

    const getBgColor = () => {
        switch (event.type) {
            case 'course_enrolled':
                return "bg-blue-500 shadow-blue-200"
            case 'module_completed':
                return "bg-emerald-500 shadow-emerald-200"
            case 'course_completed':
                return "bg-amber-500 shadow-amber-200"
            case 'certificate_earned':
                return "bg-purple-600 shadow-purple-200"
            case 'stage_advancement':
                return "bg-yellow-500 shadow-yellow-200"
            default:
                return "bg-slate-400 shadow-slate-200"
        }
    }

    const getActionText = () => {
        switch (event.type) {
            case 'course_enrolled':
                return "Started Course"
            case 'module_completed':
                return "Completed Module"
            case 'course_completed':
                return "Completed Course"
            case 'certificate_earned':
                return "Earned Certificate"
            case 'stage_advancement':
                return "Milestone"
            default:
                return "Activity"
        }
    }

    const formatDuration = (seconds?: number) => {
        if (!seconds) return null
        const hours = Math.floor(seconds / 3600)
        const minutes = Math.floor((seconds % 3600) / 60)

        if (hours > 0) return `${hours}h ${minutes}m`
        return `${minutes}m`
    }

    const itemHref = () => {
        if (event.type === 'certificate_earned') {
            return `/my-learning/certificates/${event.id.replace('cert_', '')}`
        } else if (event.type === 'course_enrolled' || event.type === 'course_completed') {
            return `/courses/${event.course_slug}`
        } else if (event.type === 'module_completed' && event.course_slug && event.module_slug) {
            return `/courses/${event.course_slug}/modules/${event.module_slug}`
        }
        return '#'
    }

    const renderContent = () => {
        if (event.type === 'stage_advancement') {
            return (
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
                            {getActionText()}
                        </span>
                        <span className="h-1 w-1 rounded-full bg-slate-300" />
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                            {format(new Date(event.timestamp), 'MMM d, yyyy')}
                        </span>
                    </div>
                    <h3 className="text-lg font-black text-slate-900">
                        Advanced to <span className="capitalize text-yellow-600">{event.dreyfus_stage}</span>
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                        Congratulations on reaching this new level of mastery!
                    </p>
                </div>
            )
        }

        return (
            <div>
                <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
                        {getActionText()}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-slate-300" />
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                        {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                    </span>
                </div>

                <h3 className="text-lg font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {event.type === 'module_completed' ? event.module_name : event.course_name}
                </h3>

                {/* Show Stage Badge for Courses and Certificates */}
                {event.dreyfus_stage && (event.type === 'course_completed' || event.type === 'certificate_earned') && (
                    <div className="mt-1 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                        Level: <span className="capitalize ml-1 font-bold">{event.dreyfus_stage}</span>
                    </div>
                )}

                {event.type === 'module_completed' && (
                    <p className="text-sm font-bold text-slate-500 mt-1">
                        in <span className="text-slate-700">{event.course_name}</span>
                    </p>
                )}

                {/* Explicit View Certificate Link */}
                {(event.type === 'certificate_earned' || (event.type === 'course_completed' && event.certificate_id)) && (
                    <div className="mt-3">
                        <Link href={`/my-learning/certificates/${(event.certificate_id || event.id).replace('cert_', '')}`}>
                            <span className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-bold rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors gap-2">
                                <Award className="w-4 h-4" />
                                View Certificate
                            </span>
                        </Link>
                    </div>
                )}
            </div>
        )
    }

    return (
        <div className="group relative flex gap-6 pb-12 last:pb-0">
            <div className="flex flex-col items-center">
                <div className={cn(
                    "relative z-10 flex h-10 w-10 items-center justify-center rounded-2xl shadow-lg transition-transform group-hover:scale-110",
                    getBgColor()
                )}>
                    {getIcon()}
                </div>
            </div>

            <div className="flex-1 pt-1.5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    {renderContent()}

                    {/* Default Link Icon (Hide for Certs as we have a button now, and Milestone) */}
                    {event.type !== 'stage_advancement' && event.type !== 'certificate_earned' && (
                        <div className="flex items-center gap-3">
                            <Link
                                href={itemHref()}
                                className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-slate-50 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                                aria-label="View Details"
                            >
                                <ArrowUpRight className="h-4 w-4" />
                            </Link>
                        </div>
                    )}
                </div>

                {event.duration_seconds ? (
                    <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 border border-slate-100">
                        <Clock className="h-3 w-3 text-slate-400" />
                        <span className="text-xs font-bold text-slate-600">{formatDuration(event.duration_seconds as number)}</span>
                    </div>
                ) : null}
            </div>
        </div>
    )
}
