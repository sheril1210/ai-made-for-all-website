"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Users, CheckCircle2, Award, AlertTriangle } from "lucide-react"

interface ClassOverviewCardsProps {
    data: {
        totalStudents: number
        avgCompletion: number
        avgScore: number
        atRiskCount: number
    }
}

export function ClassOverviewCards({ data }: ClassOverviewCardsProps) {
    const stats = [
        {
            title: "Total Students",
            value: data.totalStudents,
            icon: Users,
            color: "text-blue-600",
            bg: "bg-blue-50 dark:bg-blue-950/30"
        },
        {
            title: "Avg Course Completion",
            value: `${data.avgCompletion}%`,
            icon: CheckCircle2,
            color: "text-green-600",
            bg: "bg-green-50 dark:bg-green-950/30"
        },
        {
            title: "Avg Assessment Score",
            value: `${data.avgScore}%`,
            icon: Award,
            color: "text-purple-600",
            bg: "bg-purple-50 dark:bg-purple-950/30"
        },
        {
            title: "Students At Risk",
            value: data.atRiskCount,
            icon: AlertTriangle,
            color: "text-amber-600",
            bg: "bg-amber-50 dark:bg-amber-950/30",
            isWarning: data.atRiskCount > 0
        }
    ]

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
                <Card key={stat.title} className="overflow-hidden border-none shadow-sm bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                                <h3 className={`text-2xl font-bold mt-1 ${stat.isWarning ? "text-amber-600 dark:text-amber-500" : ""}`}>
                                    {stat.value}
                                </h3>
                            </div>
                            <div className={`p-3 rounded-xl ${stat.bg}`}>
                                <stat.icon className={`h-6 w-6 ${stat.color}`} />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}
