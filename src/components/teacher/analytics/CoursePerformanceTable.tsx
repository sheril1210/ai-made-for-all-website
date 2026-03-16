"use client"

import { useState } from "react"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, ExternalLink } from "lucide-react"
import Link from "next/link"
import { ExportButton } from "./ExportButton"

interface CoursePerformanceData {
    id: string
    title: string
    studentsEnrolled: number
    avgCompletion: number
    avgScore: number
}

interface CoursePerformanceTableProps {
    data: CoursePerformanceData[]
    classId: string
}

export function CoursePerformanceTable({ data, classId }: CoursePerformanceTableProps) {
    const [sortConfig, setSortConfig] = useState<{ key: keyof CoursePerformanceData, direction: 'asc' | 'desc' } | null>(null)

    const sortedData = [...data].sort((a, b) => {
        if (!sortConfig) return 0
        const { key, direction } = sortConfig
        if (a[key] < b[key]) return direction === 'asc' ? -1 : 1
        if (a[key] > b[key]) return direction === 'asc' ? 1 : -1
        return 0
    })

    const requestSort = (key: keyof CoursePerformanceData) => {
        let direction: 'asc' | 'desc' = 'asc'
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc'
        }
        setSortConfig({ key, direction })
    }

    return (
        <Card className="border-none shadow-sm bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-semibold">Course Performance</CardTitle>
                <ExportButton data={data} filename={`class-${classId}-course-performance.csv`} />
            </CardHeader>
            <CardContent>
                <div className="rounded-md border border-slate-200 dark:border-slate-800">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50/50 dark:bg-slate-800/50">
                                <TableHead onClick={() => requestSort('title')} className="cursor-pointer hover:text-primary transition-colors">
                                    Course Title <ArrowUpDown className="inline h-3 w-3 ml-1" />
                                </TableHead>
                                <TableHead onClick={() => requestSort('studentsEnrolled')} className="cursor-pointer hover:text-primary transition-colors text-center">
                                    Students <ArrowUpDown className="inline h-3 w-3 ml-1" />
                                </TableHead>
                                <TableHead onClick={() => requestSort('avgCompletion')} className="cursor-pointer hover:text-primary transition-colors text-center">
                                    Avg. Completion <ArrowUpDown className="inline h-3 w-3 ml-1" />
                                </TableHead>
                                <TableHead onClick={() => requestSort('avgScore')} className="cursor-pointer hover:text-primary transition-colors text-center">
                                    Avg. Score <ArrowUpDown className="inline h-3 w-3 ml-1" />
                                </TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedData.map((course) => (
                                <TableRow key={course.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                    <TableCell className="font-medium">{course.title}</TableCell>
                                    <TableCell className="text-center">{course.studentsEnrolled}</TableCell>
                                    <TableCell className="text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <div className="w-16 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                                                <div 
                                                    className="bg-blue-500 h-full rounded-full" 
                                                    style={{ width: `${course.avgCompletion}%` }}
                                                />
                                            </div>
                                            <span className="text-xs">{course.avgCompletion}%</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-center font-semibold text-emerald-600 dark:text-emerald-400">
                                        {course.avgScore}%
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" asChild>
                                            <Link href={`/teacher/analytics/assessments/${course.id}?classId=${classId}`} className="flex items-center gap-1">
                                                <ExternalLink className="h-3 w-3" />
                                                View details
                                            </Link>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    )
}
