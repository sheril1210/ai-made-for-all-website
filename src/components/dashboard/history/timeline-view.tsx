import { HistoryEvent } from '@/lib/db/history'
import { TimelineItem } from './timeline-item'
import { format, isToday, isYesterday } from 'date-fns'

interface TimelineViewProps {
    events: HistoryEvent[]
}

export function TimelineView({ events }: TimelineViewProps) {
    if (events.length === 0) {
        return (
            <div className="text-center py-16">
                <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-100">
                    <span className="text-3xl text-indigo-500">📜</span>
                </div>
                <h3 className="text-xl font-black text-slate-900 mb-2">No history found</h3>
                <p className="text-slate-500 font-medium max-w-sm mx-auto">
                    Your learning journey events will appear here once you start taking courses.
                </p>
            </div>
        )
    }

    return (
        <div className="max-w-4xl">
            <EventListRenderer events={events} />
        </div>
    )
}

function EventListRenderer({ events }: { events: HistoryEvent[] }) {
    let lastDate = ''

    return (
        <div className="relative">
            {/* Continuous vertical line background - shifted to align with new icon size */}
            <div className="absolute left-5 top-4 bottom-0 w-[2px] bg-slate-100" aria-hidden="true" />

            {events.map((event) => {
                const date = new Date(event.timestamp)
                let dateLabel = format(date, 'MMMM d, yyyy')
                if (isToday(date)) dateLabel = 'Today'
                else if (isYesterday(date)) dateLabel = 'Yesterday'

                const showHeader = dateLabel !== lastDate
                lastDate = dateLabel

                // Check for Stage Separator
                const isStageAdvancement = event.type === 'stage_advancement';

                return (
                    <div key={event.id}>
                        {/* Stage Separator */}
                        {isStageAdvancement && event.dreyfus_stage && (
                            <div className="relative py-8 flex items-center justify-center">
                                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                                    <div className="w-full border-t border-slate-200 border-dashed" />
                                </div>
                                <div className="relative flex justify-center">
                                    <span className="bg-slate-50 px-4 text-xs font-black tracking-widest text-slate-400 uppercase">
                                        {event.dreyfus_stage} Stage
                                    </span>
                                </div>
                            </div>
                        )}

                        {showHeader && !isStageAdvancement && (
                            <div className="relative pl-14 mb-8 mt-4 first:mt-0">
                                {/* Dot on the line */}
                                <div className="absolute left-[15px] top-[9px] h-3 w-3 rounded-full border-[3px] border-white bg-slate-300 z-10" />
                                <span className="text-sm font-black text-slate-400 uppercase tracking-widest">
                                    {dateLabel}
                                </span>
                            </div>
                        )}
                        <TimelineItem event={event} />
                    </div>
                )
            })}
        </div>
    )
}
