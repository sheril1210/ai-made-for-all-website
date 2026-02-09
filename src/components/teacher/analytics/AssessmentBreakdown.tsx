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
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import { Search, ArrowUpDown, ChevronRight } from "lucide-react"

import { AssessmentStat } from "@/lib/db/analytics"

interface AssessmentBreakdownProps {
    data: AssessmentStat[]
    onSelectAssessment: (id: string) => void
}

export function AssessmentBreakdown({ data, onSelectAssessment }: AssessmentBreakdownProps) {
    const [searchTerm, setSearchTerm] = useState("")
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null)

    const handleSort = (key: string) => {
        let direction: 'asc' | 'desc' = 'asc'
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc'
        }
        setSortConfig({ key, direction })
    }

    const sortedData = [...data].sort((a, b) => {
        if (!sortConfig) return 0
        const aValue = a[sortConfig.key as keyof typeof a]
        const bValue = b[sortConfig.key as keyof typeof b]

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
        return 0
    }).filter(item =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search assessments..."
                        className="pl-8"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Select defaultValue="avg">
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="avg">Avg Score</SelectItem>
                        <SelectItem value="pass">Pass Rate</SelectItem>
                        <SelectItem value="date">Date</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[300px]">Assessment</TableHead>
                            <TableHead className="cursor-pointer" onClick={() => handleSort('avg')}>
                                <div className="flex items-center gap-1">
                                    Avg Score <ArrowUpDown className="h-4 w-4" />
                                </div>
                            </TableHead>
                            <TableHead className="cursor-pointer" onClick={() => handleSort('pass')}>
                                <div className="flex items-center gap-1">
                                    Pass Rate <ArrowUpDown className="h-4 w-4" />
                                </div>
                            </TableHead>
                            <TableHead>Attempts</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sortedData.map((assessment) => (
                            <TableRow key={assessment.id}>
                                <TableCell className="font-medium">
                                    <div className="flex flex-col">
                                        <span>{assessment.title}</span>
                                        <span className="text-xs text-muted-foreground">{assessment.type}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <div className="w-16 h-2 rounded-full bg-secondary overflow-hidden">
                                            <div
                                                className="h-full bg-primary"
                                                style={{ width: `${assessment.avg}%` }}
                                            />
                                        </div>
                                        {assessment.avg}%
                                    </div>
                                </TableCell>
                                <TableCell>{assessment.pass}%</TableCell>
                                <TableCell>{assessment.attempts}</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="outline" size="sm" onClick={() => onSelectAssessment(assessment.id)}>
                                        Analysis <ChevronRight className="ml-2 h-4 w-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
