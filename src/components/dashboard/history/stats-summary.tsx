import { LearningStats } from '@/lib/db/history'
import { StatsCard } from './stats-card'
import { Clock, BookOpen, CheckCircle, Flame, GraduationCap, TrendingUp, Calendar } from 'lucide-react'
import { format } from 'date-fns'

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
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5 mb-8">
            <StatsCard
                title="Learning Time"
                value={formatTotalTime(stats.total_time_seconds)}
                icon={Clock}
                description="Total time spent"
            />
            <StatsCard
                title="Courses Done"
                value={stats.total_courses_completed}
                icon={BookOpen}
                description="Courses completed"
            />
            <StatsCard
                title="Assessments"
                value={stats.total_assessments_passed}
                icon={CheckCircle}
                description="Assessments passed"
            />
            <StatsCard
                title="Current Stage"
                value={stats.current_dreyfus_stage}
                icon={GraduationCap}
                description="Dreyfus Level"
                className="capitalize"
            />
            <StatsCard
                title="Last Progress"
                value={stats.last_progression_date ? format(new Date(stats.last_progression_date), 'MMM d, yyyy') : 'N/A'}
                icon={TrendingUp}
                description="Last milestone"
            />
        </div>
    )
}
