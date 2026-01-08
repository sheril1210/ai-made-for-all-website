import { Card } from '@/components/ui/card'
import { CheckCircle2, Clock, GraduationCap, Flame } from 'lucide-react'

interface HistoryStatsProps {
    stats: {
        total_time_spent: number
        total_modules_completed: number
        total_courses_completed: number
        current_streak: number
    }
}

export function HistoryStats({ stats }: HistoryStatsProps) {
    const formatTime = (seconds: number) => {
        const hours = Math.floor(seconds / 3600)
        const mins = Math.round((seconds % 3600) / 60)
        if (hours > 0) return `${hours}h ${mins}m`
        return `${mins}m`
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="p-6 bg-white border-slate-100 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                        <Clock className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-medium text-slate-500">Time Learned</span>
                </div>
                <div className="text-2xl font-bold text-slate-900">
                    {formatTime(stats.total_time_spent)}
                </div>
            </Card>

            <Card className="p-6 bg-white border-slate-100 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
                        <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-medium text-slate-500">Modules Done</span>
                </div>
                <div className="text-2xl font-bold text-slate-900">
                    {stats.total_modules_completed}
                </div>
            </Card>

            <Card className="p-6 bg-white border-slate-100 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
                        <GraduationCap className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-medium text-slate-500">Courses Done</span>
                </div>
                <div className="text-2xl font-bold text-slate-900">
                    {stats.total_courses_completed}
                </div>
            </Card>

            <Card className="p-6 bg-white border-slate-100 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
                        <Flame className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-medium text-slate-500">Current Streak</span>
                </div>
                <div className="text-2xl font-bold text-slate-900">
                    {stats.current_streak} days
                </div>
            </Card>
        </div>
    )
}
