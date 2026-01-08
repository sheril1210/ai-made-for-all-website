import { LearningStats } from '@/lib/db/history'
import { StatsCard } from './stats-card'
import { Clock, BookOpen, CheckCircle, Flame } from 'lucide-react'

interface StatsSummaryProps {
    stats: LearningStats | null
}

export function StatsSummary({ stats }: StatsSummaryProps) {
    if (!stats) return null

    const formatTotalTime = (seconds: number) => {
        const hours = Math.floor(seconds / 3600)
        const minutes = Math.floor((seconds % 3600) / 60)
        return `${hours}h ${minutes}m`
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <StatsCard
                title="Total Learning Time"
                value={formatTotalTime(stats.total_time_seconds)}
                icon={Clock}
                description="Time spent learning"
            />
            <StatsCard
                title="Courses Completed"
                value={stats.total_courses_completed}
                icon={BookOpen}
                description="Total courses finished"
            />
            <StatsCard
                title="Modules Completed"
                value={stats.total_modules_completed}
                icon={CheckCircle}
                description="Total modules finished"
            />
            <StatsCard
                title="Learning Streak"
                value={`${stats.current_streak_days} days`}
                icon={Flame}
                trend="Keep it up!"
                description="Current consecutive days"
            />
        </div>
    )
}
