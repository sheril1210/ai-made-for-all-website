"use client"

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"

export interface FilterState {
    dateRange: string
    activityType: string
    courseId: string
    sortBy: string
}

interface HistoryFiltersProps {
    courses: { id: string, title: string }[]
}

export function HistoryFilters({ courses }: HistoryFiltersProps) {
    const router = useRouter()
    const searchParams = useSearchParams()

    const [dateRange, setDateRange] = useState(searchParams.get("dateRange") || "all")
    const [activityType, setActivityType] = useState(searchParams.get("activityType") || "all")
    const [courseId, setCourseId] = useState(searchParams.get("courseId") || "all")
    const [sortBy, setSortBy] = useState(searchParams.get("sortBy") || "newest")

    const updateFilters = (newFilters: Partial<FilterState>) => {
        const params = new URLSearchParams(searchParams.toString())
        const currentFilters = { dateRange, activityType, courseId, sortBy, ...newFilters }

        if (currentFilters.dateRange && currentFilters.dateRange !== 'all') params.set("dateRange", currentFilters.dateRange)
        else params.delete("dateRange")

        if (currentFilters.activityType && currentFilters.activityType !== 'all') params.set("activityType", currentFilters.activityType)
        else params.delete("activityType")

        if (currentFilters.courseId && currentFilters.courseId !== 'all') params.set("courseId", currentFilters.courseId)
        else params.delete("courseId")

        if (currentFilters.sortBy && currentFilters.sortBy !== 'newest') params.set("sortBy", currentFilters.sortBy)
        else params.delete("sortBy")

        router.push(`?${params.toString()}`)
    }

    const handleDateRangeChange = (value: string) => {
        setDateRange(value)
        updateFilters({ dateRange: value })
    }

    const handleActivityTypeChange = (value: string) => {
        setActivityType(value)
        updateFilters({ activityType: value })
    }

    const handleCourseChange = (value: string) => {
        setCourseId(value)
        updateFilters({ courseId: value })
    }

    const handleSortChange = (value: string) => {
        setSortBy(value)
        updateFilters({ sortBy: value })
    }

    return (
        <div className="flex flex-wrap gap-3">
            <Select value={sortBy} onValueChange={handleSortChange}>
                <SelectTrigger 
                    className="w-[140px] h-10 rounded-xl border-slate-200 bg-slate-50 text-slate-700 font-bold text-xs uppercase tracking-wide focus:ring-indigo-500"
                    aria-label="Sort activity by"
                >
                    <SelectValue placeholder="Sort By" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="oldest">Oldest First</SelectItem>
                </SelectContent>
            </Select>

            <Select value={dateRange} onValueChange={handleDateRangeChange}>
                <SelectTrigger 
                    className="w-[140px] h-10 rounded-xl border-slate-200 bg-slate-50 text-slate-700 font-bold text-xs uppercase tracking-wide focus:ring-indigo-500"
                    aria-label="Filter by date range"
                >
                    <SelectValue placeholder="Date" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Time</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="month">This Month</SelectItem>
                </SelectContent>
            </Select>

            <Select value={activityType} onValueChange={handleActivityTypeChange}>
                <SelectTrigger 
                    className="w-[150px] h-10 rounded-xl border-slate-200 bg-slate-50 text-slate-700 font-bold text-xs uppercase tracking-wide focus:ring-indigo-500"
                    aria-label="Filter by activity type"
                >
                    <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Activities</SelectItem>
                    <SelectItem value="enrolled">Enrolled</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="certificate">Certificates</SelectItem>
                    <SelectItem value="module">Modules</SelectItem>
                </SelectContent>
            </Select>

            <Select value={courseId} onValueChange={handleCourseChange}>
                <SelectTrigger 
                    className="w-[180px] h-10 rounded-xl border-slate-200 bg-slate-50 text-slate-700 font-bold text-xs uppercase tracking-wide focus:ring-indigo-500"
                    aria-label="Filter by course"
                >
                    <SelectValue placeholder="Course" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Courses</SelectItem>
                    {courses.map(course => (
                        <SelectItem key={course.id} value={course.id}>
                            {course.title}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    )
}
