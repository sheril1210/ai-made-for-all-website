"use client"

import { HistoryEvent, LearningStats } from "@/lib/db/history"
import { StatsSummary } from "./stats-summary"
import { HistoryFilters } from "./history-filters"
import { TimelineView } from "./timeline-view"
import { Navbar } from "@/components/layout/Navbar"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

interface LearningHistoryPageProps {
    stats: LearningStats | null
    events: HistoryEvent[]
    courses: { id: string, title: string }[]
}

export function LearningHistoryPage({ stats, events, courses }: LearningHistoryPageProps) {
    return (
        <div className="min-h-screen bg-[#F8FAFF]">
            <Navbar />

            <main className="max-w-7xl mx-auto py-12 px-6">
                <div className="mb-8">
                    <Link href="/dashboard/student" className="inline-flex items-center text-sm font-bold text-slate-400 hover:text-indigo-600 mb-4 transition-colors">
                        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
                    </Link>
                    <h1 className="text-4xl font-black text-slate-900 mb-2">Learning History</h1>
                    <p className="text-slate-500 font-medium text-lg">Track your progress and celebrate your milestones.</p>
                </div>

                <StatsSummary stats={stats} />

                <div className="bg-white rounded-3xl border-none shadow-xl shadow-slate-200/50 overflow-hidden">
                    <div className="p-8 border-b border-slate-100 bg-white">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div>
                                <h2 className="text-xl font-black text-slate-900">Activity Timeline</h2>
                                <p className="text-sm text-slate-500 font-bold mt-1">Your entire learning journey</p>
                            </div>
                            <HistoryFilters courses={courses} />
                        </div>
                    </div>

                    <div className="p-8 bg-slate-50/30">
                        <TimelineView events={events} />
                    </div>
                </div>
            </main>
        </div>
    )
}
