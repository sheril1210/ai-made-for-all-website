import { LearningActivity } from '@/types/module'
import { HistoryItem } from './HistoryItem'
import { isToday, isYesterday, isThisWeek, isThisMonth } from 'date-fns'

interface HistoryTimelineProps {
    activities: LearningActivity[]
}

export function HistoryTimeline({ activities }: HistoryTimelineProps) {
    // Group activities by date category
    const grouped = activities.reduce((acc, activity) => {
        const date = new Date(activity.timestamp)
        let key = 'Earlier'

        if (isToday(date)) key = 'Today'
        else if (isYesterday(date)) key = 'Yesterday'
        else if (isThisWeek(date)) key = 'This Week'
        else if (isThisMonth(date)) key = 'This Month'

        if (!acc[key]) acc[key] = []
        acc[key].push(activity)
        return acc
    }, {} as Record<string, LearningActivity[]>)

    // Order of keys
    const order = ['Today', 'Yesterday', 'This Week', 'This Month', 'Earlier']

    if (activities.length === 0) {
        return (
            <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p className="text-slate-500">No learning history found yet.</p>
                <p className="text-sm text-slate-400 mt-2">Start a course to see your progress here!</p>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            {order.map(key => {
                const groupItems = grouped[key]
                if (!groupItems || groupItems.length === 0) return null

                return (
                    <div key={key} className="space-y-4">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider pl-1">{key}</h3>
                        <div className="space-y-3">
                            {groupItems.map(item => (
                                <HistoryItem key={item.id} activity={item} />
                            ))}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
