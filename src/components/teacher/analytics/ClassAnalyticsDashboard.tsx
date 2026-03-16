"use client"

import { useState } from "react"
import { 
    useDetailedClassAnalytics, 
    useClassTrends, 
    useClassCoursePerformance, 
    useClassStudentPerformance 
} from "@/hooks/analytics/useTeacherAnalytics"
import { ClassOverviewCards } from "./ClassOverviewCards"
import { TrendsChart } from "./TrendsChart"
import { CoursePerformanceTable } from "./CoursePerformanceTable"
import { StudentPerformanceTable } from "./StudentPerformanceTable"
import { AtRiskSection } from "./AtRiskSection"
import { 
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { RefreshCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ClassAnalyticsDashboardProps {
    classId: string
    className: string
}

export function ClassAnalyticsDashboard({ classId, className }: ClassAnalyticsDashboardProps) {
    const [dateRange, setDateRange] = useState("30")

    const { data: overview, isLoading: overviewLoading, refetch: refetchOverview } = useDetailedClassAnalytics(classId)
    const { data: trends, isLoading: trendsLoading } = useClassTrends(classId, parseInt(dateRange))
    const { data: courseData, isLoading: courseLoading } = useClassCoursePerformance(classId)
    const { data: studentData, isLoading: studentLoading } = useClassStudentPerformance(classId)

    const isLoading = overviewLoading || trendsLoading || courseLoading || studentLoading

    const atRiskStudents = studentData 
        ? (studentData as any[]).filter((s: any) => s.status === 'at_risk' || s.status === 'inactive')
        : []

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Class Analytics: {className}</h1>
                    <p className="text-muted-foreground">Class-wide performance and individual student tracking</p>
                </div>
                <div className="flex items-center gap-3">
                    <Select value={dateRange} onValueChange={setDateRange}>
                        <SelectTrigger className="w-[180px] bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
                            <SelectValue placeholder="Date Range" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="7">Last 7 days</SelectItem>
                            <SelectItem value="30">Last 30 days</SelectItem>
                            <SelectItem value="90">Last 90 days</SelectItem>
                            <SelectItem value="365">All time</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => refetchOverview()}
                        title="Refresh data"
                        className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-md"
                    >
                        <RefreshCcw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                    </Button>
                </div>
            </div>

            {isLoading && !overview ? (
                <div className="space-y-8">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {[...Array(4)].map((_, i) => (
                            <Skeleton key={i} className="h-32 rounded-xl" />
                        ))}
                    </div>
                    <Skeleton className="h-[400px] rounded-xl" />
                    <Skeleton className="h-[400px] rounded-xl" />
                </div>
            ) : (
                <>
                    {/* Metrics Section */}
                    {overview && <ClassOverviewCards data={overview} />}

                    {/* Trends Chart */}
                    {trends && <TrendsChart data={trends} />}

                    {/* At Risk Alert */}
                    <AtRiskSection data={atRiskStudents} />

                    {/* Tables Section */}
                    <div className="grid gap-8">
                        {courseData && <CoursePerformanceTable data={courseData} classId={classId} />}
                        {studentData && <StudentPerformanceTable data={studentData} classId={classId} />}
                    </div>
                </>
            )}
        </div>
    )
}
