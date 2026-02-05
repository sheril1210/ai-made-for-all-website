'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Search, Loader2 } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import type { GradingQueueItem } from '@/lib/actions/teacher-grading'

interface GradingQueueTableProps {
    initialData: GradingQueueItem[]
}

export function GradingQueueTable({ initialData }: GradingQueueTableProps) {
    const router = useRouter()
    const [data, setData] = useState<GradingQueueItem[]>(initialData)
    const [sortField, setSortField] = useState<'submitted_at' | 'student_name'>('submitted_at')
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc') // Story says oldest first by default
    const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'partial' | 'graded'>('all')
    const [courseFilter, setCourseFilter] = useState<string>('all')
    const [searchQuery, setSearchQuery] = useState('')

    // Sync state with props when revalidated
    useEffect(() => {
        setData(initialData)
    }, [initialData])

    // Extract unique courses for filter dropdown
    const uniqueCourses = Array.from(new Set(initialData.map(item => item.course_id)))
        .map(id => {
            const item = initialData.find(i => i.course_id === id)
            return { id: id, title: item?.course_title || 'Unknown Course' }
        })
        .filter(c => c.id) // Filter out undefined if any

    const handleSort = (field: 'submitted_at' | 'student_name') => {
        if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
        } else {
            setSortField(field)
            setSortDirection('asc')
        }
    }

    const filteredData = data
        .filter(item => {
            // Status Filter
            if (statusFilter === 'pending' && (item.is_partial || item.status === 'graded')) return false
            if (statusFilter === 'partial' && !item.is_partial) return false
            if (statusFilter === 'graded' && item.status !== 'graded') return false

            // Course Filter
            if (courseFilter !== 'all' && item.course_id !== courseFilter) return false

            // Search Filter
            if (searchQuery) {
                const query = searchQuery.toLowerCase()
                return (
                    item.student_name.toLowerCase().includes(query) ||
                    item.assessment_title.toLowerCase().includes(query) ||
                    item.course_title.toLowerCase().includes(query)
                )
            }
            return true
        })
        .sort((a, b) => {
            const fieldA = a[sortField]
            const fieldB = b[sortField]

            if (fieldA < fieldB) return sortDirection === 'asc' ? -1 : 1
            if (fieldA > fieldB) return sortDirection === 'asc' ? 1 : -1
            return 0
        })

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                <div className="flex gap-2">
                    <Select value={statusFilter} onValueChange={(val: any) => setStatusFilter(val)}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="pending">Pending Review</SelectItem>
                            <SelectItem value="partial">Partially Graded</SelectItem>
                            <SelectItem value="graded">Graded</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={courseFilter} onValueChange={setCourseFilter}>
                        <SelectTrigger className="w-[200px]">
                            <SelectValue placeholder="Filter by Course" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Courses</SelectItem>
                            {uniqueCourses.map(course => (
                                <SelectItem key={course.id} value={course.id}>
                                    {course.title}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search student or assessment..."
                        className="pl-8"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead
                                className="cursor-pointer hover:bg-muted/50"
                                onClick={() => handleSort('student_name')}
                            >
                                Student Name {sortField === 'student_name' && (sortDirection === 'asc' ? '↑' : '↓')}
                            </TableHead>
                            <TableHead>Course</TableHead>
                            <TableHead>Assessment</TableHead>
                            <TableHead
                                className="cursor-pointer hover:bg-muted/50"
                                onClick={() => handleSort('submitted_at')}
                            >
                                Submitted {sortField === 'submitted_at' && (sortDirection === 'asc' ? '↑' : '↓')}
                            </TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                                    No assessments found matching your filters.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredData.map((item) => (
                                <TableRow key={item.attempt_id}>
                                    <TableCell className="font-medium">{item.student_name}</TableCell>
                                    <TableCell>{item.course_title}</TableCell>
                                    <TableCell>{item.assessment_title}</TableCell>
                                    <TableCell>{formatDate(item.submitted_at)}</TableCell>
                                    <TableCell>
                                        {item.status === 'graded' ? (
                                            <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-200 border-none">
                                                Graded
                                            </Badge>
                                        ) : (item as any).is_partial ? (
                                            <Badge variant="secondary" className="bg-orange-100 text-orange-800 hover:bg-orange-200 border-none">
                                                Partially Graded
                                            </Badge>
                                        ) : (
                                            <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-200 border-none">
                                                Pending Review
                                            </Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            size="sm"
                                            onClick={() => router.push(`/teacher/grading/${item.attempt_id}`)}
                                        >
                                            Review
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <div className="text-sm text-muted-foreground">
                Showing {filteredData.length} submissions
            </div>
        </div>
    )
}
