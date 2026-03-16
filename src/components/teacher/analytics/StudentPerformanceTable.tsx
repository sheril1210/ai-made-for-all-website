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
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowUpDown, Search, User } from "lucide-react"
import Link from "next/link"
import { ExportButton } from "./ExportButton"

interface StudentPerformanceData {
    student_id: string
    student_name: string
    courses_enrolled: number
    average_progress: number
    average_assessment_score: number
    last_activity_date: string | null
    status: 'on_track' | 'at_risk' | 'inactive' | 'completed'
}

interface StudentPerformanceTableProps {
    data: StudentPerformanceData[]
    classId: string
}

export function StudentPerformanceTable({ data, classId }: StudentPerformanceTableProps) {
    const [searchTerm, setSearchTerm] = useState("")
    const [statusFilter, setStatusFilter] = useState<string>("all")
    const [sortConfig, setSortConfig] = useState<{ key: keyof StudentPerformanceData, direction: 'asc' | 'desc' } | null>(null)

    const filteredData = data.filter(student => {
        const matchesSearch = student.student_name.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesStatus = statusFilter === "all" || student.status === statusFilter
        return matchesSearch && matchesStatus
    })

    const sortedData = [...filteredData].sort((a, b) => {
        if (!sortConfig) return 0
        const { key, direction } = sortConfig
        const valA = a[key]
        const valB = b[key]
        
        if (valA === null) return 1
        if (valB === null) return -1

        if (valA < valB) return direction === 'asc' ? -1 : 1
        if (valA > valB) return direction === 'asc' ? 1 : -1
        return 0
    })

    const requestSort = (key: keyof StudentPerformanceData) => {
        let direction: 'asc' | 'desc' = 'asc'
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc'
        }
        setSortConfig({ key, direction })
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'on_track':
                return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">On Track</Badge>
            case 'at_risk':
                return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">At Risk</Badge>
            case 'inactive':
                return <Badge variant="outline" className="bg-slate-50 text-slate-700 border-slate-200">Inactive</Badge>
            case 'completed':
                return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Completed</Badge>
            default:
                return <Badge variant="outline">{status}</Badge>
        }
    }

    return (
        <Card className="border-none shadow-sm bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-lg font-semibold">Individual Student Performance</CardTitle>
                <div className="flex items-center gap-4">
                    <div className="relative w-64">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search students..."
                            className="pl-8 h-9"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-[140px] h-9">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="on_track">On Track</SelectItem>
                            <SelectItem value="at_risk">At Risk</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                    </Select>
                    <ExportButton data={data} filename={`class-${classId}-student-performance.csv`} />
                </div>
            </CardHeader>
            <CardContent>
                <div className="rounded-md border border-slate-200 dark:border-slate-800">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50/50 dark:bg-slate-800/50">
                                <TableHead onClick={() => requestSort('student_name')} className="cursor-pointer hover:text-primary transition-colors">
                                    Student Name <ArrowUpDown className="inline h-3 w-3 ml-1" />
                                </TableHead>
                                <TableHead onClick={() => requestSort('courses_enrolled')} className="cursor-pointer hover:text-primary transition-colors text-center">
                                    Enrolled <ArrowUpDown className="inline h-3 w-3 ml-1" />
                                </TableHead>
                                <TableHead onClick={() => requestSort('average_progress')} className="cursor-pointer hover:text-primary transition-colors text-center">
                                    Avg. Progress <ArrowUpDown className="inline h-3 w-3 ml-1" />
                                </TableHead>
                                <TableHead onClick={() => requestSort('average_assessment_score')} className="cursor-pointer hover:text-primary transition-colors text-center">
                                    Avg. Score <ArrowUpDown className="inline h-3 w-3 ml-1" />
                                </TableHead>
                                <TableHead onClick={() => requestSort('last_activity_date')} className="cursor-pointer hover:text-primary transition-colors">
                                    Last Activity <ArrowUpDown className="inline h-3 w-3 ml-1" />
                                </TableHead>
                                <TableHead className="text-right">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedData.map((student) => (
                                <TableRow key={student.student_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                    <TableCell className="font-medium">
                                        <Link 
                                            href={`/teacher/students/${student.student_id}/analytics`}
                                            className="flex items-center gap-2 hover:text-blue-600 transition-colors"
                                        >
                                            <div className="h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                                                <User className="h-4 w-4 text-slate-500" />
                                            </div>
                                            {student.student_name}
                                        </Link>
                                    </TableCell>
                                    <TableCell className="text-center">{student.courses_enrolled}</TableCell>
                                    <TableCell className="text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <div className="w-16 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                                                <div 
                                                    className="bg-blue-500 h-full rounded-full" 
                                                    style={{ width: `${student.average_progress}%` }}
                                                />
                                            </div>
                                            <span className="text-xs">{student.average_progress}%</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-center font-semibold">
                                        {student.average_assessment_score}%
                                    </TableCell>
                                    <TableCell className="text-slate-500 text-sm">
                                        {student.last_activity_date ? new Date(student.last_activity_date).toLocaleDateString() : 'Never'}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {getStatusBadge(student.status)}
                                    </TableCell>
                                </TableRow>
                            ))}
                            {sortedData.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                        No students found matching your filters.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    )
}
